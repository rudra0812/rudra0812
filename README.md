![A rotating trefoil drawn in ASCII characters](https://raw.githubusercontent.com/rudra0812/rudra0812/21ea5a502c130427b1fa0d3a1911c5a70ae8ec2b/field.svg)

# Rudra Pratap Singh

**Applied AI Engineer** · Technology Consulting & Independent Research  
Bengaluru, India · [LinkedIn ↗](https://www.linkedin.com/in/rudra0812singh/)

I build software for operations teams. In inventory planning, I work on two questions people ask when stock runs low. What triggered the alert? Which action makes sense now?

My independent research explores how autonomous systems respond when conditions change. I use simulations and small, reproducible experiments to study robot coordination, computer vision and information retrieval.

### Challenge result

[![Tutor Intelligence warehouse challenge, 10th at submission](https://img.shields.io/badge/Tutor%20Intelligence-10th%20at%20submission-14685c?style=flat)](https://www.atomsnotelectrons.com/)

On 1 Jan 2027, my entry placed **10th at submission** in the [Tutor Intelligence warehouse challenge](https://www.atomsnotelectrons.com/). Five simulated robots fulfilled **1,000 orders in 29,719 ticks**. Starting directly from their assigned positions saved the last 234 ticks. The fleet made the same 213 refill trips in both runs.

### Selected experiments

**[Waiting for weights ↗](https://rudra0812.github.io/lerobot-parameter-freshness/)** · LeRobot & distributed systems  
How long does a learner keep a worker busy after a robot disconnects? In a local gRPC benchmark, checking for cancellation during the four-second wait cut median handler exit time from 4,005 ms to 54 ms.

[![LeRobot study evidence checks](https://github.com/rudra0812/lerobot-parameter-freshness/actions/workflows/evidence.yml/badge.svg)](https://github.com/rudra0812/lerobot-parameter-freshness/actions/workflows/evidence.yml) · [Measurements](https://github.com/rudra0812/lerobot-parameter-freshness/tree/main/docs/data) · [Upstream pull request](https://github.com/huggingface/lerobot/pull/5970)

**[Switchyard ↗](https://github.com/rudra0812/switchyard)** · Robotics & autonomous systems  
One warehouse robot stalls. Which of the other 99 need to wait? Replay the same incident under different traffic rules and compare the delay across the fleet.

**[Touchline ↗](https://github.com/neugence/whipscribe-buildathon/pull/350)** · Information retrieval  
A transcript search finds the original claim but misses a later correction. On 12 scripted examples, adding football vocabulary raised the number of relevant lines found in the top two suggestions from 2 to 8.

**[Driving video compression ↗](https://github.com/rudra0812/driving-video-compression)** · Computer vision  
How much video can a driving system discard before its predictions change? Explore the trade-off between archive size, scene labels and motion estimates across 600 frame pairs.

**[Match sheet extractor ↗](https://github.com/rudra0812/match-sheet-extractor)** · Computer vision  
From a photograph of a football match sheet to a structured lineup.

[![Match sheet extractor offline checks](https://github.com/rudra0812/match-sheet-extractor/actions/workflows/offline-checks.yml/badge.svg)](https://github.com/rudra0812/match-sheet-extractor/actions/workflows/offline-checks.yml)

### Open-source field note

**[HTTPX #4012 ↗](https://github.com/encode/httpx/discussions/4012#discussioncomment-20994719)** · Why can a 29-byte file produce a 990-byte request body?

<details>
<summary>Reproduce the gzip case locally</summary>

A gzip reader exposes the compressed file descriptor but yields decompressed bytes. In this fixture the original data is 1,000 bytes. Skipping 10 leaves 990. Even subtracting the offset from the compressed size mixes two units.

Run with Python 3.12 and HTTPX 0.28.1. The example inspects outgoing requests without sending them.

```python
import gzip
import tempfile

import httpx

with tempfile.TemporaryFile() as disk:
    disk.write(gzip.compress(b"x" * 1000, mtime=0))
    disk.seek(0)
    with gzip.GzipFile(fileobj=disk, mode="rb") as stream:
        for use_iterator in (False, True):
            stream.seek(10)
            body = iter(lambda: stream.read(128), b"") if use_iterator else stream
            req = httpx.Request("POST", "https://example.invalid", content=body)
            framing = req.headers.get("content-length") or req.headers.get("transfer-encoding")
            payload = b"".join(req.stream)
            assert payload == b"x" * 990
            print(framing, len(payload))
```

| Request content | Framing observed | Bytes read |
|---|---|---:|
| Gzip reader | Content-Length 29 | 990 |
| Iterator over the same reader | Chunked | 990 |

The exact compressed size can vary by runtime. Both paths must yield the same payload. The iterator avoids declaring a size in advance.

</details>

### Open source & research interests

I’m interested in collaborating on open-source tools for evaluating AI agents and simulating autonomous systems. One question I’d like to explore next is how a drone can tell when its visual navigation estimate has become unreliable.
