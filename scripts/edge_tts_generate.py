import asyncio
import json
import os
import subprocess
import sys
import tempfile
import edge_tts


def get_audio_duration(mp3_path: str) -> float:
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            mp3_path,
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip())


async def synthesize_segment(
    speech_text: str,
    voice: str,
    rate: str,
    out_path: str,
):
    last_err = None
    for attempt in range(4):
        try:
            comm = edge_tts.Communicate(
                speech_text,
                voice=voice,
                rate=rate,
                boundary="WordBoundary",
            )
            word_events = []
            audio_chunks = []
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    audio_chunks.append(chunk["data"])
                elif chunk["type"] == "WordBoundary":
                    start_sec = chunk["offset"] / 10_000_000.0
                    dur_sec = chunk["duration"] / 10_000_000.0
                    word_events.append(
                        {
                            "text": chunk["text"],
                            "startSec": start_sec,
                            "endSec": start_sec + dur_sec,
                        }
                    )
            with open(out_path, "wb") as f:
                for b in audio_chunks:
                    f.write(b)
            return word_events
        except Exception as exc:
            last_err = exc
            await asyncio.sleep(0.6 * (attempt + 1))
    raise last_err


async def main():
    payload = json.loads(sys.stdin.read())
    segments = payload["segments"]
    voice = payload.get("voice", "hi-IN-MadhurNeural")
    rate = payload.get("rate", "+6%")
    fps = int(payload.get("fps", 30))
    output_mp3 = payload["outputMp3"]

    os.makedirs(os.path.dirname(output_mp3), exist_ok=True)

    with tempfile.TemporaryDirectory() as tmpdir:
        concat_lines = []
        cues = {}
        cue_order = []
        all_words = []
        cursor_sec = 0.0

        for idx, seg in enumerate(segments):
            seg_id = seg["id"]
            speech_text = seg["speechText"]
            caption_text = seg.get("captionText") or speech_text
            seg_path = os.path.join(tmpdir, f"seg_{idx:03d}.mp3")

            word_events = await synthesize_segment(speech_text, voice, rate, seg_path)
            seg_dur = get_audio_duration(seg_path)
            concat_lines.append(f"file '{seg_path.replace(chr(92), '/')}'")

            seg_start = cursor_sec
            seg_end = cursor_sec + seg_dur

            cues[seg_id] = {
                "id": seg_id,
                "text": caption_text,
                "startSec": round(seg_start, 3),
                "endSec": round(seg_end, 3),
                "startFrame": round(seg_start * fps),
                "endFrame": max(round(seg_start * fps) + 1, round(seg_end * fps)),
            }
            cue_order.append(seg_id)

            caption_tokens = [w for w in caption_text.split() if w]
            if word_events and caption_tokens:
                # Map spoken WordBoundary slots proportionally onto caption_tokens
                n_cap = len(caption_tokens)
                n_ev = len(word_events)
                for ci, tok in enumerate(caption_tokens):
                    ev_idx = min(n_ev - 1, int(ci * n_ev / n_cap))
                    next_ev_idx = min(n_ev - 1, int((ci + 1) * n_ev / n_cap) - 1)
                    if next_ev_idx < ev_idx:
                        next_ev_idx = ev_idx
                    w_start = seg_start + word_events[ev_idx]["startSec"]
                    w_end = seg_start + word_events[next_ev_idx]["endSec"]
                    # Sub-divide if multiple caption tokens share one event
                    same_bucket_count = sum(
                        1
                        for k in range(n_cap)
                        if min(n_ev - 1, int(k * n_ev / n_cap)) == ev_idx
                    )
                    if same_bucket_count > 1:
                        pos_in_bucket = sum(
                            1
                            for k in range(ci)
                            if min(n_ev - 1, int(k * n_ev / n_cap)) == ev_idx
                        )
                        span = max(0.08, w_end - w_start)
                        sub_step = span / same_bucket_count
                        w_start = w_start + pos_in_bucket * sub_step
                        w_end = w_start + sub_step * 0.92

                    s_frame = round(w_start * fps)
                    e_frame = max(s_frame + 1, round(w_end * fps))
                    all_words.append(
                        {
                            "word": tok,
                            "startSec": round(w_start, 3),
                            "endSec": round(w_end, 3),
                            "startFrame": s_frame,
                            "endFrame": e_frame,
                        }
                    )

            cursor_sec = seg_end

        list_path = os.path.join(tmpdir, "concat.txt")
        with open(list_path, "w", encoding="utf-8") as lf:
            lf.write("\n".join(concat_lines))

        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                list_path,
                "-c:a",
                "libmp3lame",
                "-b:a",
                "192k",
                output_mp3,
            ],
            capture_output=True,
            check=True,
        )

        total_dur = get_audio_duration(output_mp3) + 0.4
        print(
            json.dumps(
                {
                    "durationSeconds": round(total_dur, 3),
                    "durationInFrames": max(fps, int(round(total_dur * fps))),
                    "cues": cues,
                    "cueOrder": cue_order,
                    "words": all_words,
                }
            )
        )


if __name__ == "__main__":
    asyncio.run(main())
