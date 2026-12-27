# Slimference packages

[Browse the engine catalog](https://slimference.github.io/packages/) · [Releases](https://github.com/slimference/packages/releases) · [Index](https://slimference.github.io/packages/index.json)

Install one engine or combine several in a compatible Slimference runtime. Packages contain the engine and its CUDA kernels for Linux x86-64. Model weights, runtime images and machine configuration are separate.

## Install

With a Slimference Compose checkout, an existing runtime image and the corresponding GGUF models mounted, run from the directory containing `compose.yaml`:

```sh
docker compose run --rm engine install muse-glimmer qwen4
docker compose up -d serve
```

The installer shows the native code it will install. Only approve sources you trust. Check the generated model paths, device placement and context limits before starting the server. Engine presets target a three-GPU host.

For a standalone package store, use a Slimference CLI with release-asset support:

```sh
slim repo add official https://slimference.github.io/packages
slim search glimmer
slim install muse-glimmer --repo official
```

## Updates

```sh
docker compose run --rm engine list --check
docker compose run --rm engine update qwen4
docker compose restart serve
```

Use `engine install qwen4@0.4.61` for a specific version or `engine rollback qwen4` to restore the previous lock. The server loads the versions selected in `slimference.lock` from local storage.

## Package layout

- `docs/index.json` lists releases, download locations, target platforms, runtime requirements and manifest SHA-256 hashes.
- `docs/<engine>/<version>/slim.toml` pins the SHA-256 of each library.
- Each [GitHub Release](https://github.com/slimference/packages/releases) holds the libraries named in its manifest. A new build gets a new version.

A checksum verifies content against a trusted index. It does not establish that a publisher or native library is safe. Review the selected repository before installing.
