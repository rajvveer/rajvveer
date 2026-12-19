![Rajveer Shekhawat, systems and full-stack developer in Jaipur, India. C, C++, Rust, TypeScript, JavaScript and Dart.](./jaipur.png)

## [NexusOS](https://github.com/rajvveer/nexusOs)

I’m building **NexusOS**, an x86-64 operating system with a kernel I wrote from scratch in C and assembly.

I built the bootloader, memory manager, and **Aurora desktop**. Now I can open **Chrome for Windows** and load a web page through my own TCP/IP stack.

[![Chrome, Terminal and Files running side by side on the NexusOS Aurora desktop](https://raw.githubusercontent.com/rajvveer/nexusOs/main/screenshots/os-hero.png)](https://github.com/rajvveer/nexusOs)

<p align="center">
  <a href="https://github.com/rajvveer/nexusOs#-boot-flow">Boot sequence</a> &nbsp; · &nbsp;
  <a href="https://github.com/rajvveer/nexusOs#%EF%B8%8F-architecture-overview">Architecture</a> &nbsp; · &nbsp;
  <a href="https://github.com/rajvveer/nexusOs#-build--run">Build &amp; run</a> &nbsp; · &nbsp;
  <a href="https://github.com/rajvveer/nexusOs#-screenshots">Screenshot gallery</a>
</p>

<details>
<summary><strong>How I cut Chrome’s first page load from 61s to 14s in QEMU</strong></summary>

I switched disk reads to DMA, bounded the filesystem cache and limited redraws to parts of the screen that changed. On the same 1080p Windows test setup, Chrome’s first window appeared in **9.20s**, down from **53.63s**. Its first HTTPS page finished loading in **13.62s**, down from **61.04s**. [Measurements and remaining latency issues](https://github.com/rajvveer/nexusOs#-screenshots).

</details>

## More of my work

| Project | Language | What I built |
| :--- | :--- | :--- |
| **[Pulse](https://github.com/rajvveer/Pulse_backend_c-)** | `C++` | I ported a neighborhood social network’s backend from Node.js to C++ and built a [Next.js moderation dashboard](https://github.com/rajvveer/Pulse_admin). |
| **[EditAI](https://github.com/rajvveer/editAi)** | `Rust` | An image editing API with [tests for job cancellation and persistence](https://github.com/rajvveer/editAi#verification). |
| **[ASHVECTOR](https://github.com/rajvveer/Call_oF_Duty)** | `TypeScript` | A 6v6 browser shooter with a Three.js client and a [server that synchronizes each match](https://github.com/rajvveer/Call_oF_Duty/blob/main/docs/NETWORKING.md). |
| **[Samurai](https://github.com/rajvveer/Samurai)** | `JavaScript` | A live activity feed with notifications. I [load-tested the API](https://github.com/rajvveer/Samurai/blob/main/docs/LOAD_TEST_REPORT.md) with up to 900,000 events. |
| **[ArvyaX](https://github.com/rajvveer/arya)** | `Dart` | A [Flutter app](https://github.com/rajvveer/arya#architecture-explanation) that pairs timed ambient audio with a journal stored on the device. |
