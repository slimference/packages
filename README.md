# Slimference packages

[Browse files](https://slimference.github.io/packages/) · [Package index](https://slimference.github.io/packages/index.json)

The repository URL is `https://slimference.github.io/packages`. It serves the engine libraries and CUDA kernels directly. The current builds target Linux x86-64 and NVIDIA SM86. Supply your own runtime and model weights.

## Install

In a Slimference Compose project with the runtime image and models available, choose any combination of engines.

```sh
docker compose run --rm engine install muse-glimmer qwen4
docker compose up -d serve
```

To add a package to a standalone Slimference store, register the directory once.

```sh
slim repo add official https://slimference.github.io/packages
slim search glimmer
slim install muse-glimmer --repo official
```

Approve native code only from a source you trust. Check the model paths, device placement and context limits before starting the server. The included presets target three GPUs.

## Updates

```sh
docker compose run --rm engine list --check
docker compose run --rm engine update qwen4
docker compose restart serve
```

Restart when idle. Use `engine install qwen4@0.4.61` to pin a version or `engine rollback qwen4` to return to the previous lock.

## Repository layout

GitHub Pages serves the contents of `docs/` at the repository URL. The same directory works on a static HTTPS server or as a local mirror.

```text
index.json
<package>/
  <version>/
    slim.toml
    lib/
      <native libraries>
```

* The Slimference schema 1 index records platform and runtime requirements and pins each manifest by SHA-256.
* Package directories use [Semantic Versioning](https://semver.org/spec/v2.0.0.html). Publish a new version for any changed file. Retain earlier versions for existing locks.
* Library paths are relative to the manifest. Each manifest records the SHA-256 of every library.
* The HTML pages are optional directory listings. Installers read the JSON and TOML files directly.

## Publish

Copy the complete, verified package directory into `docs/<package>/<version>/`, then run the following with the current Slimference CLI and Python 3.11 or newer.

```sh
slim --no-packages repo build-index docs --name packages
python3 directory.py
git status --short --untracked-files=all
```

Review the paths and hashes before pushing. Keep `docs/.nojekyll` and use ordinary Git blobs for the libraries. Only distribute authorized public binaries. Never include model weights, private source trees or credentials. For a staged deployment, publish the version directory before changing the index. The site must stay within [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
