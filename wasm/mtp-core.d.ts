// world root:component/root
import type * as MtpCoreHostCallbacks from './interfaces/mtp-core-host-callbacks.js'; // mtp:core/host-callbacks@0.2.0
import type * as MtpCoreTypes from './interfaces/mtp-core-types.js'; // mtp:core/types@0.2.0
import type * as WasiCliEnvironment from './interfaces/wasi-cli-environment.js'; // wasi:cli/environment@0.2.2
import type * as WasiCliExit from './interfaces/wasi-cli-exit.js'; // wasi:cli/exit@0.2.2
import type * as WasiCliStderr from './interfaces/wasi-cli-stderr.js'; // wasi:cli/stderr@0.2.2
import type * as WasiCliStdin from './interfaces/wasi-cli-stdin.js'; // wasi:cli/stdin@0.2.2
import type * as WasiCliStdout from './interfaces/wasi-cli-stdout.js'; // wasi:cli/stdout@0.2.2
import type * as WasiClocksWallClock from './interfaces/wasi-clocks-wall-clock.js'; // wasi:clocks/wall-clock@0.2.2
import type * as WasiFilesystemPreopens from './interfaces/wasi-filesystem-preopens.js'; // wasi:filesystem/preopens@0.2.2
import type * as WasiFilesystemTypes from './interfaces/wasi-filesystem-types.js'; // wasi:filesystem/types@0.2.2
import type * as WasiIoError from './interfaces/wasi-io-error.js'; // wasi:io/error@0.2.2
import type * as WasiIoStreams from './interfaces/wasi-io-streams.js'; // wasi:io/streams@0.2.2
import type * as MtpCoreBridgeExports from './interfaces/mtp-core-bridge.js'; // mtp:core/bridge@0.2.0
export interface ImportObject {
  "mtp:core/host-callbacks@0.2.0": typeof MtpCoreHostCallbacks,
  "mtp:core/types@0.2.0": typeof MtpCoreTypes,
  "wasi:cli/environment@0.2.2": typeof WasiCliEnvironment,
  "wasi:cli/exit@0.2.2": typeof WasiCliExit,
  "wasi:cli/stderr@0.2.2": typeof WasiCliStderr,
  "wasi:cli/stdin@0.2.2": typeof WasiCliStdin,
  "wasi:cli/stdout@0.2.2": typeof WasiCliStdout,
  "wasi:clocks/wall-clock@0.2.2": typeof WasiClocksWallClock,
  "wasi:filesystem/preopens@0.2.2": typeof WasiFilesystemPreopens,
  "wasi:filesystem/types@0.2.2": typeof WasiFilesystemTypes,
  "wasi:io/error@0.2.2": typeof WasiIoError,
  "wasi:io/streams@0.2.2": typeof WasiIoStreams,
}
export interface Root {
  "mtp:core/bridge@0.2.0": typeof MtpCoreBridgeExports,
  bridge: typeof MtpCoreBridgeExports,
  /** Permanently stop this instance and dispose guest-owned host resources. */
  readonly _util: { stop(): void; whenIdle(): Promise<void>;  /** Test whether a value is a declared WIT result error from this instance. */
  isComponentError(value: unknown): value is Error & { readonly payload: unknown }; };
}

/**
* Options accepted by `instantiate`.
*/
export interface InstantiateOptions {
  /**
  * Whether this instance logs debugging information with `console.debug`.
  * Bindings contain the statements that log only when they were generated
  * with the `debug` runtime profile.
  * Defaults to whether the JCO_DEBUG environment variable is set when
  * instantiation begins. Later changes to the options or to the
  * environment do not affect the instance.
  */
  debug?: boolean;
  /**
  * Called with each trap of this instance as it happens, in whichever
  * task: including one a guest left running, which no call of the host's
  * would otherwise fail for. Not called for stopping the instance, which
  * it may do itself.
  */
  onTrap?: (error: WebAssembly.RuntimeError) => void;
  /** Runtime overrides for this instance. */
  shim?: {
    /** Platform globals used instead of those on `globalThis`. */
    globals?: {
      /**
      * The WebAssembly implementation used by this instance,
      * including by the default `instantiateCore`. Defaults to
      * `globalThis.WebAssembly`.
      */
      WebAssembly?: typeof WebAssembly;
    };
  };
}


/**
* Instantiates this component with the provided imports and
* returns a map of all the exports of the component.
*
* This function is intended to be similar to the
* `WebAssembly.Instantiate` constructor. The second `imports`
* argument is the "import object" for wasm, except here it
* uses component-model-layer types instead of core wasm
* integers/numbers/etc.
*
* The first argument to this function, `getCoreModule`, is
* used to compile core wasm modules within the component.
* Components are composed of core wasm modules and this callback
* will be invoked per core wasm module. The caller of this
* function is responsible for reading the core wasm module
* identified by `path` and returning its compiled
* `WebAssembly.Module` object. This would use the
* `WebAssembly.Module` constructor on the web, for example.
*
* The optional `options` argument configures instantiation; see
* `InstantiateOptions`.
*/
export function instantiate(
getCoreModule: (path: string) => WebAssembly.Module,
imports: ImportObject,
instantiateCore?: (module: WebAssembly.Module, imports: Record<string, any>) => WebAssembly.Instance,
options?: InstantiateOptions
): Root;
export function instantiate(
getCoreModule: (path: string) => WebAssembly.Module | Promise<WebAssembly.Module>,
imports: ImportObject,
instantiateCore?: (module: WebAssembly.Module, imports: Record<string, any>) => WebAssembly.Instance | Promise<WebAssembly.Instance>,
options?: InstantiateOptions
): Root | Promise<Root>;

