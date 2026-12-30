<a href="https://rajvveer.github.io/rajvveer/commit-hop/">
  <picture>
    <source media="(max-width: 680px) and (prefers-reduced-motion: reduce) and (prefers-color-scheme: light)" srcset="./commit-hop-mobile-day.png">
    <source media="(max-width: 680px) and (prefers-reduced-motion: reduce)" srcset="./commit-hop-mobile-night.png">
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: light)" srcset="./commit-hop-day.png">
    <source media="(prefers-reduced-motion: reduce)" srcset="./commit-hop-night.png">
    <source media="(max-width: 680px) and (prefers-color-scheme: light)" srcset="./commit-hop-mobile-day.gif">
    <source media="(max-width: 680px)" srcset="./commit-hop-mobile-night.gif">
    <source media="(prefers-color-scheme: light)" srcset="./commit-hop-day.gif">
    <img src="./commit-hop-night.gif" width="100%" alt="Commit Hop">
  </picture>
</a>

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

## [Axiom-1B](https://huggingface.co/AxiomModels)

I trained a **billion-parameter language model from scratch** on **100 billion tokens** without knowledge distillation. I’m exploring how much reasoning and tool use I can fit into a model small enough to run on a phone.

- **Axiom-1B** follows instructions, reasons through problems, and calls tools using structured JSON.
- **Axiom-1B-Search-8K** answers questions from web search results and retrieved documents within an 8,192-token context window.

I plan to release both models’ weights under **Apache 2.0** on [Hugging Face](https://huggingface.co/AxiomModels).

## More of my work

| Project | Language | What I built |
| :--- | :--- | :--- |
| **[Pulse](https://github.com/rajvveer/Pulse_backend_c-)** | `C++` | I ported a neighborhood social network’s backend from Node.js to C++ and built a [Next.js moderation dashboard](https://github.com/rajvveer/Pulse_admin). |
| **[EditAI](https://github.com/rajvveer/editAi)** | `Rust` | An image editing API with [tests for job cancellation and persistence](https://github.com/rajvveer/editAi#verification). |
| **[ASHVECTOR](https://github.com/rajvveer/Call_oF_Duty)** | `TypeScript` | A 6v6 browser shooter with a Three.js client and a [server that synchronizes each match](https://github.com/rajvveer/Call_oF_Duty/blob/main/docs/NETWORKING.md). |
| **[Samurai](https://github.com/rajvveer/Samurai)** | `JavaScript` | A live activity feed with notifications. I [load-tested the API](https://github.com/rajvveer/Samurai/blob/main/docs/LOAD_TEST_REPORT.md) with up to 900,000 events. |
| **[ArvyaX](https://github.com/rajvveer/arya)** | `Dart` | A [Flutter app](https://github.com/rajvveer/arya#architecture-explanation) that pairs timed ambient audio with a journal stored on the device. |
