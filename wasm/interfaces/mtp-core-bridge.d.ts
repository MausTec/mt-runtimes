/** @module Interface mtp:core/bridge@0.2.0 **/
export function init(): void;
/**
 * @throws {Error & { payload: string }} The error of the result, as the `payload` of the thrown error.
 */
export function loadPlugin(json: string): number;
export function freePlugin(slot: number): void;
export function setPluginConfig(slot: number, configJson: string): boolean;
export function registerHostFunction(name: string, requiredPermission: string | undefined): void;
export function registerEvent(name: string, requiredPermission: string | undefined): void;
export function fireEvent(slot: number, event: string, args: Array<ArgValue>): ExecutionResult;
export function callFunction(slot: number, name: string, args: Array<ArgValue>): ExecutionResult;
export function setTracing(enabled: boolean): void;
export function getPluginName(slot: number): string | undefined;
export function getConfigFields(slot: number): string | undefined;
export function getConfigValue(slot: number, key: string): ConfigValue | undefined;
export function setConfigValue(slot: number, key: string, value: ConfigValue): boolean;
export function getGlobalValue(slot: number, key: string): ConfigValue | undefined;
export function setGlobalValue(slot: number, key: string, value: ConfigValue): boolean;
export function resetGlobals(slot: number): boolean;
export type ArgValue = import('./mtp-core-types.js').ArgValue;
export type ExecutionResult = import('./mtp-core-types.js').ExecutionResult;
export type ConfigValue = import('./mtp-core-types.js').ConfigValue;
