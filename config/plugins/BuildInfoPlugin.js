'use strict';

/**
 * Custom Webpack 5 plugin — emits build-info.json into the compilation output.
 * Demonstrates apply(compiler) + processAssets (Webpack 5 sources API).
 */
class BuildInfoPlugin {
  /**
   * @param {{ filename?: string }} [options]
   */
  constructor(options = {}) {
    this.filename = options.filename || 'build-info.json';
  }

  /**
   * @param {import('webpack').Compiler} compiler
   */
  apply(compiler) {
    const pluginName = 'BuildInfoPlugin';

    compiler.hooks.thisCompilation.tap(pluginName, (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: pluginName,
          stage: compilation.PROCESS_ASSETS_STAGE_ADDITIONS,
        },
        () => {
          const info = JSON.stringify(
            {
              builtAt: new Date().toISOString(),
              mode: compiler.options.mode,
              gitSha: process.env.GIT_SHA || process.env.GITHUB_SHA || 'local',
              version: process.env.npm_package_version || '0.0.0',
            },
            null,
            2,
          );

          compilation.emitAsset(
            this.filename,
            new compiler.webpack.sources.RawSource(info),
          );
        },
      );
    });

    compiler.hooks.done.tap(pluginName, (stats) => {
      if (stats.hasErrors()) {
        return;
      }
      // Structured build log — useful in CI without dumping full stats
      // eslint-disable-next-line no-console
      console.info(
        `[${pluginName}] emitted ${this.filename} (${stats.endTime - stats.startTime}ms)`,
      );
    });
  }
}

module.exports = { BuildInfoPlugin };
