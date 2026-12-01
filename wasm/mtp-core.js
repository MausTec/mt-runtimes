"use components";
const $cm$RESOURCE_TABLE_FLAG = 1 << 30;
function $cm$checkedEntryValue(context, table, handle, scope) {
	let value = table[handle * 2 + 1];
	if (value === void 0 || scope & 1073741824) {
		let owner = table._resourcePeers?.find((peer) => peer[handle * 2 + 1] !== void 0 && !(peer[handle * 2] & 1073741824));
		if (owner) throw new context.RuntimeError(`handle index ${handle} used with the wrong type, expected ${table._resourceKind} but found a different ${owner._resourceKind}`);
		throw new context.RuntimeError(`unknown handle index ${handle >>> 0}`);
	}
	return value;
}
function $cm$promiseWithResolvers() {
	if (Promise.withResolvers) return Promise.withResolvers();
	let resolve;
	let reject;
	return {
		promise: new Promise((res, rej) => {
			resolve = res;
			reject = rej;
		}),
		resolve,
		reject
	};
}
function $cm$isPromiseLike(value) {
	return value !== null && (typeof value == "object" || typeof value == "function") && typeof value.then == "function";
}
const $cm$initializeTaskRegisters = () => ({});
function $cm$registerSlot(componentIdx) {
	return componentIdx === -1 ? "host" : componentIdx;
}
function $cm$validate(args) {
	if (!args) throw TypeError("args missing");
	if (args.taskID === void 0) throw TypeError("missing task ID");
	if (args.threadID === void 0) throw TypeError("missing thread ID");
	if (args.componentIdx === void 0) throw TypeError("missing component idx");
}
function $cm$readTaskRegister(registers, componentIdx) {
	return (componentIdx == null ? registers.current : registers[$cm$registerSlot(componentIdx)]) ?? void 0;
}
const $cm$getCurrentTaskMeta = (registers, componentIdx) => {
	let value = $cm$readTaskRegister(registers, componentIdx);
	return value === void 0 ? void 0 : { ...value };
};
const $cm$setCurrentTaskMeta = (registers, args) => {
	$cm$validate(args);
	let { taskID, threadID, componentIdx } = args;
	return registers.current = registers[$cm$registerSlot(componentIdx)] = {
		taskID,
		threadID,
		componentIdx
	};
};
function $cm$withCurrentTaskMeta(registers, args) {
	$cm$validate(args);
	if (!args.fn) throw TypeError("missing fn");
	let { taskID, threadID, componentIdx, fn } = args;
	let previous = registers[$cm$registerSlot(componentIdx)] ?? null;
	let previousCurrent = registers.current ?? null;
	try {
		registers.current = registers[$cm$registerSlot(componentIdx)] = {
			taskID,
			threadID,
			componentIdx
		};
		return fn();
	} catch (error) {
		throw error;
	} finally {
		registers[$cm$registerSlot(componentIdx)] = previous;
		registers.current = previousCurrent;
	}
}
function $cm$withCurrentTaskMetaAsync(registers, args) {
	$cm$validate(args);
	if (!args.fn) throw TypeError("missing fn");
	let { taskID, threadID, componentIdx, fn } = args;
	let previous = registers[$cm$registerSlot(componentIdx)] ?? null;
	let previousCurrent = registers.current ?? null;
	let result;
	try {
		registers.current = registers[$cm$registerSlot(componentIdx)] = {
			taskID,
			threadID,
			componentIdx
		};
		result = fn();
	} catch (error) {
		registers[$cm$registerSlot(componentIdx)] = previous;
		registers.current = previousCurrent;
		throw error;
	}
	if (!$cm$isPromiseLike(result)) {
		registers[$cm$registerSlot(componentIdx)] = previous;
		registers.current = previousCurrent;
		return result;
	}
	return (async () => {
		try {
			return await result;
		} catch (error) {
			throw error;
		} finally {
			registers[$cm$registerSlot(componentIdx)]?.threadID === threadID && registers[$cm$registerSlot(componentIdx)]?.taskID === taskID && (registers[$cm$registerSlot(componentIdx)] = null);
			registers.current?.threadID === threadID && registers.current?.taskID === taskID && (registers.current = null);
		}
	})();
}
const $cm$clearCurrentTaskMeta = async (registers, args) => {
	$cm$validate(args);
	let { taskID, threadID, componentIdx } = args;
	let meta = registers[$cm$registerSlot(componentIdx)];
	if (!meta) throw Error(`missing current thread meta for component idx [${componentIdx}]`);
	if (meta.threadID !== threadID) throw Error(`thread ID [${meta.threadID}] != requested ID [${threadID}]`);
	if (meta.taskID !== taskID) throw Error(`task ID [${meta.taskID}] != requested ID [${taskID}]`);
	if (meta.componentIdx !== componentIdx) throw Error(`component idx [${meta.componentIdx}] != requested idx [${componentIdx}]`);
	registers[$cm$registerSlot(componentIdx)] = null;
	registers.current?.threadID === threadID && registers.current?.taskID === taskID && (registers.current = null);
};
let $cm$cursorKey;
function $cm$getParams() {
	let cursor = $cm$cursorFor(this);
	if (cursor.offset !== 0) {
		cursor.values = cursor.values.slice(cursor.offset);
		cursor.offset = 0;
	}
	cursor.exposed = !0;
	return cursor.values;
}
function $cm$setParams(values) {
	let cursor = $cm$cursorFor(this);
	cursor.values = values;
	cursor.offset = 0;
	cursor.exposed = !0;
}
function $cm$initializeParams(context, values) {
	$cm$cursorKey ??= Symbol("jco flat parameter cursor");
	Object.defineProperty(context, $cm$cursorKey, { value: {
		values,
		offset: 0,
		exposed: !0
	} });
	Object.defineProperty(context, "params", {
		get: $cm$getParams,
		set: $cm$setParams,
		enumerable: !0,
		configurable: !0
	});
}
function $cm$cursorFor(context) {
	return $cm$cursorKey ? context[$cm$cursorKey] : void 0;
}
function $cm$remainingParams(context) {
	let cursor = $cm$cursorFor(context);
	return cursor ? cursor.values.length - cursor.offset : context.params.length;
}
function $cm$readParam(context, index) {
	let cursor = $cm$cursorFor(context);
	return cursor ? cursor.values[cursor.offset + index] : context.params[index];
}
function $cm$copyParams(context, count) {
	let cursor = $cm$cursorFor(context);
	return cursor ? cursor.values.slice(cursor.offset, cursor.offset + count) : context.params.slice(0, count);
}
function $cm$consumeParams(context, count) {
	let cursor = $cm$cursorFor(context);
	if (!cursor) context.params = context.params.slice(count);
	else if (cursor.exposed) {
		cursor.values = cursor.values.slice(cursor.offset + count);
		cursor.offset = 0;
		cursor.exposed = !1;
	} else cursor.offset = Math.min(cursor.values.length, cursor.offset + count);
}
function $cm$takeParam(context, error) {
	let cursor = $cm$cursorFor(context);
	if (!cursor) {
		if (context.params.length === 0) throw Error(error);
		let value = context.params[0];
		context.params = context.params.slice(1);
		return value;
	}
	if (cursor.offset === cursor.values.length) throw Error(error);
	let value = cursor.values[cursor.offset];
	if (cursor.exposed) {
		cursor.values = cursor.values.slice(cursor.offset + 1);
		cursor.offset = 0;
		cursor.exposed = !1;
	} else cursor.offset++;
	return value;
}
function $cm$createLowerContext(options, useCursor = (options.params?.length ?? 0) >= 64) {
	let context = {
		componentIdx: options.componentIdx,
		vals: options.vals,
		memory: options.memory,
		memoryView: void 0,
		useDirectParams: options.useDirectParams,
		stringEncoding: options.stringEncoding,
		storagePtr: options.storagePtr,
		storageLen: options.storageLen,
		realloc: options.realloc,
		lowerResource: options.lowerResource
	};
	useCursor ? $cm$initializeParams(context, options.params) : context.params = options.params;
	return context;
}
let $cm$scalarLifts;
function $cm$registerScalarLift(lift, direct, memory) {
	$cm$scalarLifts ??= new WeakMap();
	$cm$scalarLifts.set(lift, {
		direct,
		memory
	});
	return !0;
}
function $cm$scalarLiftValue(lift, direct) {
	let scalar = $cm$scalarLifts?.get(lift);
	return direct ? scalar?.direct : scalar?.memory;
}
function $cm$withConstructorStatics(constructor, statics) {
	Object.defineProperties(constructor, statics);
	return constructor;
}
function $cm$onNextMacrotask(callback) {
	if (typeof MessageChannel == "function") {
		let channel = new MessageChannel();
		let cancelled = !1;
		channel.port1.onmessage = () => {
			channel.port1.close();
			cancelled || callback();
		};
		channel.port2.postMessage(null);
		return () => {
			cancelled = !0;
			channel.port1.close();
		};
	}
	let handle = setTimeout(callback, 0);
	return () => clearTimeout(handle);
}
const $cm$reportTrap = (context, err) => {
	let { storeTrap, RuntimeError } = context;
	if (storeTrap.onTrap === null || storeTrap.stopped) return;
	if (!(err instanceof RuntimeError) || storeTrap.trapsReported.has(err)) return;
	storeTrap.trapsReported.add(err);
	let trap = $cm$normalizeCoreTrap(context.normalization, err);
	try {
		storeTrap.onTrap(trap);
	} catch (e) {
		queueMicrotask(() => {
			throw e;
		});
	}
};
function $cm$isIdle(context) {
	if (context.storeTrap.error !== null) return !0;
	for (let [componentIdx, metas] of context.tasks) if (componentIdx !== -1 && metas.length > 0) return !1;
	return !0;
}
const $cm$checkIdle = (context) => {
	context.checkCalls?.();
	let { idleWaiters } = context.storeAsyncState;
	if (idleWaiters.size === 0 || !$cm$isIdle(context)) return;
	let waiters = [...idleWaiters];
	idleWaiters.clear();
	for (let resolve of waiters) resolve();
};
const $cm$whenIdle = (context) => {
	if ($cm$isIdle(context)) return Promise.resolve();
	return new Promise((resolve) => {
		context.storeAsyncState.idleWaiters.add(resolve);
	});
};
const $cm$stopInstance = (context) => {
	let { storeTrap, storeAsyncState, asyncState, symbolDispose } = context;
	if (storeTrap.stopped) return;
	storeTrap.stopped = !0;
	let err = new context.RuntimeError("component instance has been stopped");
	storeTrap.error ??= err;
	clearTimeout(storeAsyncState.deadlockCheck);
	storeAsyncState.deadlockCheck = null;
	for (let state of asyncState.values()) state.markTrapped(err);
	for (let reject of storeTrap.stopWaiters) reject(err);
	storeTrap.stopWaiters.clear();
	let pending = [...context.tasks.values()].flat().map((meta) => meta.task);
	for (let task of pending) task.stop(err);
	for (let state of asyncState.values()) state.stop();
	let errors = [];
	for (let channels of context.channels) for (let i = 2, data = channels.data(); i < data.length; i += 2) {
		let channel = data[i];
		if (channel === void 0 || channel === context.RepTable.FREE) continue;
		try {
			channel.onInstanceStop?.();
		} catch (e) {
			errors.push(e);
		}
	}
	let resources = new Set();
	for (let { handles, captures } of storeTrap.resourceTables) for (let i = 2; i < handles.length; i += 2) {
		if ((handles[i] & $cm$tableFlag) !== 0 || !(handles[i + 1] >= $cm$tableOwn)) continue;
		let resource = captures.get(handles[i + 1] - $cm$tableOwn);
		resource !== void 0 && resources.add(resource);
	}
	for (let { captures } of storeTrap.resourceTables) captures.clear();
	storeTrap.resourceTables.length = 0;
	for (let resource of resources) {
		if (storeTrap.disposed.has(resource)) continue;
		try {
			resource[symbolDispose]?.();
		} catch (error) {
			errors.push(error);
		}
	}
	if (errors.length) throw AggregateError(errors, "failed to dispose stopped instance resources");
};
const $cm$initializeInstanceFlags = () => new Map();
const $cm$initializeStoreTrap = (onTrap = null) => ({
	error: null,
	stopped: !1,
	resourceTables: [],
	stopWaiters: new Set(),
	disposed: new WeakSet(),
	onTrap,
	trapsReported: new WeakSet()
});
const $cm$initializeStoreAsyncState = () => ({
	deadlockCheck: null,
	pendingHostOperations: 0,
	hostOperationsByComponent: null,
	hostWakeupScheduled: !1,
	idleWaiters: new Set(),
	syncCalls: [],
	heldResumptions: []
});
const $cm$initializeComponentAsyncStates = () => new Map();
const $cm$initializeCoreTrapMessages = (messages) => new Map(Object.entries(messages));
function $cm$normalizeCoreTrap(context, err) {
	let { RuntimeError, messages: trapMessages } = context;
	if (!(err instanceof RuntimeError)) return err;
	let message = trapMessages.get(err.message);
	message !== void 0 && (err.message = message);
	return err;
}
function $cm$describeTask(task) {
	return {
		taskID: task.id(),
		componentIdx: task.componentIdx(),
		state: task.taskState(),
		rootTaskID: task.getRootTask().id()
	};
}
function $cm$attachDeadlockDetail(err, pendingHostOperations, suspendedTasks, exitedTasks, unresolvedRoots) {
	err.deadlockDetail = {
		pendingHostOperations,
		suspendedTasks: [...suspendedTasks].map($cm$describeTask),
		exitedTasks: [...exitedTasks].map($cm$describeTask),
		unresolvedRootTaskIDs: [...unresolvedRoots].map((root) => root.id())
	};
}
function $cm$checkForDeadlock(context) {
	let { storeAsyncState, storeTrap, asyncState } = context;
	if (storeAsyncState.deadlockCheck !== null || storeTrap.error !== null) return;
	storeAsyncState.deadlockCheck = setTimeout(() => {
		storeAsyncState.deadlockCheck = null;
		if (storeTrap.error !== null) return;
		if ($cm$currentSyncCall(storeAsyncState) !== void 0) {
			$cm$checkSyncCallBlocked(context);
			return;
		}
		if (storeAsyncState.pendingHostOperations > 0) return;
		for (let state of asyncState.values()) if (state.hasPendingSchedulerWork()) {
			state.runTickLoop();
			return;
		}
		$cm$trapBlockedStore(context, void 0);
	}, 0);
}
function $cm$currentSyncCall(storeAsyncState) {
	let call = storeAsyncState.syncCalls.at(-1);
	if (call === void 0 || call.task.isResolvedState() || call.task.isRejected()) return;
	return call;
}
function $cm$checkSyncCallBlocked(context) {
	let { storeAsyncState, storeTrap, asyncState } = context;
	if (storeTrap.error !== null || storeTrap.stopped) return !1;
	let call = $cm$currentSyncCall(storeAsyncState);
	if (call === void 0) return !1;
	let hostOperations = storeAsyncState.hostOperationsByComponent;
	if (hostOperations?.has(call.componentIdx) || hostOperations?.has(-1)) return !1;
	for (let state of asyncState.values()) {
		if (state.componentIdx() === call.componentIdx && state.hasSyncCallCandidate()) return !1;
		if (state.hasRunningStackWithin(call)) return !1;
	}
	$cm$trapBlockedStore(context, call);
	return !0;
}
function $cm$trapBlockedStore(context, syncCall) {
	let { RuntimeError, storeAsyncState, storeTrap, asyncState } = context;
	let suspendedTasks = new Set();
	for (let state of asyncState.values()) for (let meta of state.suspendedTaskMetas()) suspendedTasks.add(meta.task);
	let unresolvedRoots = new Set();
	for (let task of suspendedTasks) {
		let root = task.getRootTask();
		root.isResolvedState() || unresolvedRoots.add(root);
	}
	let exitedTasks = new Set();
	for (let state of asyncState.values()) for (let task of state.unresolvedExitedTasks()) {
		exitedTasks.add(task);
		unresolvedRoots.add(task.getRootTask());
	}
	syncCall !== void 0 && unresolvedRoots.add(syncCall.task.getRootTask());
	if (unresolvedRoots.size === 0) return;
	let err = new RuntimeError(syncCall === void 0 ? "wasm trap: deadlock detected: event loop cannot make further progress" : "cannot block a synchronous task before returning");
	$cm$attachDeadlockDetail(err, storeAsyncState.pendingHostOperations, suspendedTasks, exitedTasks, unresolvedRoots);
	storeTrap.error = err;
	for (let root of unresolvedRoots) {
		root.setErrored(err);
		root.reject(err);
	}
	for (let task of [...suspendedTasks, ...exitedTasks]) if (!task.isResolvedState() && unresolvedRoots.has(task.getRootTask())) {
		task.setErrored(err);
		task.reject(err);
	}
	for (let state of asyncState.values()) state.markTrapped(err);
	for (let state of asyncState.values()) {
		state.abandonLockWaiters();
		state.abandonEntrySlotWaiters();
	}
	for (let state of asyncState.values()) state.runTickLoop();
}
function $cm$isWithinSyncCall(task, call) {
	let current = task;
	for (;;) {
		if (current === call.task || current.componentIdx() === call.componentIdx) return !0;
		let subtask = current.getParentSubtask();
		if (!subtask || subtask.isAsync) return !1;
		current = subtask.getParentTask();
	}
}
function $cm$trackHostOperation(context, operation, componentIdx) {
	let { storeAsyncState, asyncState, symbolDispose, storeTrap } = context;
	if (storeTrap.stopped) throw storeTrap.error;
	let result = operation();
	if (!$cm$isPromiseLike(result)) {
		if (storeTrap.stopped) throw storeTrap.error;
		return result;
	}
	return $cm$trackHostPromise(context, result, storeTrap, storeAsyncState, asyncState, symbolDispose, componentIdx);
}
function $cm$trackHostPromise(context, result, storeTrap, storeAsyncState, asyncState, symbolDispose, componentIdx) {
	storeAsyncState.pendingHostOperations++;
	let owner = componentIdx ?? -1;
	let byComponent = storeAsyncState.hostOperationsByComponent ??= new Map();
	byComponent.set(owner, (byComponent.get(owner) ?? 0) + 1);
	let rejectStopped;
	let stopped = new Promise((_, reject) => {
		rejectStopped = reject;
	});
	storeTrap.stopWaiters.add(rejectStopped);
	storeTrap.stopped && rejectStopped(storeTrap.error);
	let tracked = Promise.race([result, stopped]).finally(() => {
		storeTrap.stopWaiters.delete(rejectStopped);
		storeAsyncState.pendingHostOperations--;
		let remaining = (byComponent.get(owner) ?? 0) - 1;
		remaining > 0 ? byComponent.set(owner, remaining) : byComponent.delete(owner);
		if (storeAsyncState.pendingHostOperations < 0) throw Error("negative pending host operation count");
		if (!storeAsyncState.hostWakeupScheduled) {
			storeAsyncState.hostWakeupScheduled = !0;
			queueMicrotask(() => {
				storeAsyncState.hostWakeupScheduled = !1;
				if (storeTrap.stopped) return;
				for (let state of asyncState.values()) state.runTickLoop();
				$cm$checkForDeadlock(context);
			});
		}
	});
	for (let sym of [Symbol.asyncDispose, symbolDispose]) typeof sym == "symbol" && typeof result[sym] == "function" && (tracked[sym] = () => result[sym]());
	return tracked;
}
function $cm$checkMayLeave(context, componentIdx) {
	let { RuntimeError, instanceFlags } = context;
	if (instanceFlags.get(componentIdx)?.value !== 1) throw new RuntimeError("cannot leave component instance");
}
function $cm$guardMayLeave(context, componentIdx, fn) {
	return function(...args) {
		$cm$checkMayLeave(context, componentIdx);
		return fn.apply(this, args);
	};
}
function $cm$recordTrap(context, componentIdx, err, convertsRangeErrors = !1) {
	let { RuntimeError, registers: currentTaskMeta } = context;
	convertsRangeErrors && err instanceof RangeError && (err = new RuntimeError("out of bounds memory access"));
	if (err instanceof RuntimeError) {
		let idx = componentIdx ?? currentTaskMeta.current?.componentIdx;
		idx != null && $cm$getOrCreateAsyncState(context.lookup, idx).markTrapped(err);
	}
	return err;
}
function $cm$guardTrap(context, componentIdx, fn, convertsRangeErrors = !1) {
	return function(...args) {
		try {
			return fn.apply(this, args);
		} catch (err) {
			throw $cm$recordTrap(context, componentIdx, err, convertsRangeErrors);
		}
	};
}
function $cm$getOrCreateAsyncState(context, componentIdx) {
	let { asyncState, ComponentAsyncState } = context;
	let state = asyncState.get(componentIdx);
	if (state === void 0 && !asyncState.has(componentIdx)) {
		state = new ComponentAsyncState({ componentIdx });
		asyncState.set(componentIdx, state);
	}
	return state;
}
const $cm$TICK_DONE = "done";
const $cm$TICK_RESUMED = "resumed";
const $cm$TICK_IDLE = "idle";
function $cm$afterDelay(callback, ms) {
	let handle = setTimeout(callback, ms);
	return () => clearTimeout(handle);
}
function $cm$defineComponentAsyncState() {
	return class ComponentAsyncState {
		#$16;
		static EVENT_HANDLER_EVENTS = ["backpressure-change"];
		static TickResult = {
			DONE: $cm$TICK_DONE,
			RESUMED: $cm$TICK_RESUMED,
			IDLE: $cm$TICK_IDLE
		};
		#$15;
		#$b = !1;
		#$8d;
		#$4f = null;
		#$50 = [];
		#$56 = 0;
		#$21 = null;
		#$24 = [];
		#$23 = null;
		#$4e = !1;
		#$62 = 0;
		#$8b = new Map();
		#$96 = new Set();
		#$26 = null;
		#$95 = !1;
		#$94 = null;
		#$3 = 0;
		#$4 = 0n;
		#$31 = [];
		#$54 = 0n;
		#$92 = null;
		#$57;
		#$51 = !0;
		handles;
		subtasks;
		threads;
		constructor(context, args) {
			this.#$16 = context;
			this.#$15 = args.componentIdx;
			this.handles = new this.#$16.RepTable({
				target: `component [${this.#$15}] handles (waitable objects)`,
				space: $cm$getHandleIndexSpace(this.#$16.indexSpaces, this.#$15)
			});
			this.subtasks = new this.#$16.RepTable({ target: `component [${this.#$15}] subtasks` });
			this.threads = new this.#$16.RepTable({ target: `component [${this.#$15}] threads` });
		}
		componentIdx() {
			return this.#$15;
		}
		get mayLeave() {
			let flags = this.#$16.instanceFlags.get(this.#$15);
			return flags === void 0 ? this.#$51 : flags.value === 1;
		}
		set mayLeave(value) {
			if (typeof value != "boolean") throw TypeError("mayLeave must be a boolean");
			this.#$51 = value;
			let flags = this.#$16.instanceFlags.get(this.#$15);
			flags !== void 0 && (flags.value = +!!value);
		}
		errored() {
			return this.#$26 !== null;
		}
		setErrored(err) {
			if (this.#$26) return;
			err ||= Object.assign(Error("error elswehere (see other component instance error)"), { componentIdx: this.#$15 });
			this.#$26 = err;
		}
		markTrapped(err) {
			if (!(err instanceof this.#$16.RuntimeError)) return !1;
			let trap = $cm$normalizeCoreTrap(this.#$16.normalization, err);
			this.#$95 = !0;
			this.#$94 === null && (this.#$94 = trap);
			this.#$16.storeTrap.error === null && (this.#$16.storeTrap.error = trap);
			this.#$16.reportTrap?.(trap);
			this.#$16.checkIdle?.();
			return !0;
		}
		isTrapped() {
			return this.#$95;
		}
		throwIfInterrupted() {
			if (this.#$16.storeTrap.stopped) throw this.#$16.storeTrap.error;
			if (this.#$95) throw this.#$94 ?? new this.#$16.RuntimeError(this.#$16.cannotEnter);
		}
		throwIfTrapped() {
			if (this.#$16.storeTrap.stopped) throw this.#$16.storeTrap.error;
			if (this.#$95) throw new this.#$16.RuntimeError(this.#$16.cannotEnter);
		}
		callingSyncImport(val) {
			if (val === void 0) return this.#$b;
			if (typeof val != "boolean") throw TypeError("invalid setting for async import");
			let prev = this.#$b;
			this.#$b = val;
			prev === !0 && this.#$b === !1 && this.#notifySyncImportEnd();
		}
		#notifySyncImportEnd() {
			let existing = this.#$8d;
			this.#$8d = void 0;
			existing?.resolve();
		}
		async waitForSyncImportCallEnd() {
			await (this.#$8d ??= $cm$promiseWithResolvers()).promise;
		}
		setBackpressure(v) {
			this.#$3 = v;
			for (let handler of this.#$31.filter((handler) => handler.event === "backpressure-change")) handler.fn(v);
			return this.#$3;
		}
		getBackpressure() {
			return this.#$3;
		}
		incrementBackpressure() {
			let current = this.#$3;
			if (current < 0 || current > 2 ** 16) throw Error(`invalid current backpressure value [${current}]`);
			let newValue = this.getBackpressure() + 1;
			if (newValue >= 2 ** 16) throw new this.#$16.RuntimeError("backpressure counter overflow");
			return this.setBackpressure(newValue);
		}
		decrementBackpressure() {
			let current = this.#$3;
			if (current < 0 || current > 2 ** 16) throw Error(`invalid current backpressure value [${current}]`);
			let newValue = current - 1;
			if (newValue < 0) throw new this.#$16.RuntimeError("backpressure counter underflow");
			return this.setBackpressure(newValue);
		}
		hasBackpressure() {
			return this.#$3 > 0;
		}
		waitForBackpressure() {
			if (!this.hasBackpressure()) return Promise.resolve(null);
			this.addBackpressureWaiter();
			return new Promise((resolve) => {
				let pending = !0;
				let handlerID = this.registerHandler({
					event: "backpressure-change",
					fn: (bp) => {
						if (bp !== 0 || !pending) return;
						pending = !1;
						this.removeHandler({
							event: "backpressure-change",
							handlerID
						});
						this.removeBackpressureWaiter();
						resolve(null);
					}
				});
			});
		}
		registerHandler(args) {
			let { event, fn } = args;
			if (!event) throw Error("missing handler event");
			if (!fn) throw Error("missing handler fn");
			if (!ComponentAsyncState.EVENT_HANDLER_EVENTS.includes(event)) throw Error(`unrecognized event handler [${event}]`);
			let handlerID = this.#$54++;
			this.#$31.push({
				id: handlerID,
				fn,
				event
			});
			return handlerID;
		}
		removeHandler(args) {
			let { event, handlerID } = args;
			this.#$31 = this.#$31.filter((handler) => handler.event !== event || handler.id !== handlerID);
		}
		getBackpressureWaiters() {
			return this.#$4;
		}
		addBackpressureWaiter() {
			this.#$4++;
		}
		removeBackpressureWaiter() {
			this.#$4--;
			if (this.#$4 < 0) throw Error("unexepctedly negative number of backpressure waiters");
		}
		isExclusivelyLocked() {
			return this.#$4f !== null;
		}
		exclusivelyLockedBy(taskID) {
			return this.#$4f === taskID;
		}
		exclusiveLock(taskID) {
			if (taskID == null) throw Error("exclusive lock requires the acquiring task id");
			if (this.#$4f !== null) throw Error(`component [${this.#$15}] exclusive lock held by task [${this.#$4f}], requested by [${taskID}]`);
			this.#$4f = taskID;
		}
		acquireExclusiveLock(taskID) {
			if (taskID == null) throw Error("exclusive lock requires the acquiring task id");
			if (this.#$4f === null) {
				this.#$4f = taskID;
				return;
			}
			if (this.#$4f === taskID) throw Error(`task [${taskID}] already holds the lock for component [${this.#$15}]`);
			return new Promise((resolve) => {
				this.#$50.push({
					taskID,
					resolve
				});
			});
		}
		numWaitingToEnter() {
			return this.#$56;
		}
		addWaitingToEnter() {
			this.#$56++;
		}
		removeWaitingToEnter() {
			if (this.#$56 === 0) throw Error("unexpectedly negative number of tasks waiting to enter");
			this.#$56--;
		}
		hasEnteringTask() {
			return this.#$21 !== null;
		}
		entrySlotBusy(taskID) {
			if (this.#$21 !== null) return !0;
			if (this.#$23 !== null) return this.#$23 !== taskID;
			return this.#$24.length > 0;
		}
		waitForEntrySlot(taskID) {
			return new Promise((resolve) => {
				this.#$24.push({
					taskID,
					resolve
				});
			});
		}
		passEntrySlot(taskID) {
			if (this.#$23 !== taskID) return !1;
			this.#$23 = null;
			this.#handOffEntrySlot();
			return !0;
		}
		#handOffEntrySlot() {
			if (this.#$21 !== null || this.#$23 !== null) return;
			let next = this.#$24.shift();
			if (!next) {
				this.#$8b.size > 0 && this.runTickLoop();
				return;
			}
			this.#$23 = next.taskID;
			next.resolve();
		}
		abandonEntrySlotWaiters() {
			this.#$23 = null;
			for (let waiter of this.#$24.splice(0)) waiter.resolve();
		}
		beginEntry(taskID) {
			if (this.#$21 !== null) throw Error(`task [${taskID}] cannot enter component [${this.#$15}] while task [${this.#$21}] is entering`);
			this.#$23 === taskID && (this.#$23 = null);
			this.#$21 = taskID;
		}
		endEntry(taskID) {
			if (this.#$21 !== taskID) return !1;
			this.#$21 = null;
			this.#handOffEntrySlot();
			return !0;
		}
		abandonLockWaiters() {
			let waiters = this.#$50.splice(0);
			for (let waiter of waiters) waiter.resolve();
		}
		cancelExclusiveLockWaiter(taskID) {
			let idx = this.#$50.findIndex((waiter) => waiter.taskID === taskID);
			if (idx === -1) return !1;
			let [waiter] = this.#$50.splice(idx, 1);
			waiter.resolve();
			return !0;
		}
		exclusiveRelease(taskID) {
			if (this.#$4f !== taskID) return !1;
			this.#$4f = null;
			let handlers = this.#$57;
			if (handlers?.callbacks.length) {
				for (; handlers.next < handlers.callbacks.length;) {
					let index = handlers.next++;
					let fn = handlers.callbacks[index];
					handlers.callbacks[index] = void 0;
					try {
						fn();
					} catch (err) {
						throw err;
					}
				}
				handlers.callbacks.length = 0;
				handlers.next = 0;
			}
			this.#scheduleLockHandoff();
			return !0;
		}
		#scheduleLockHandoff() {
			if (this.#$4e || this.#$50.length === 0) return;
			this.#$4e = !0;
			queueMicrotask(() => {
				this.#$4e = !1;
				if (this.#$4f !== null) return;
				let next = this.#$50.shift();
				if (!next) return;
				this.#$4f = next.taskID;
				next.resolve();
			});
		}
		onNextExclusiveRelease(fn) {
			(this.#$57 ??= {
				callbacks: [],
				next: 0
			}).callbacks.push(fn);
		}
		async waitForExclusiveRelease() {
			for (; this.isExclusivelyLocked();) await new Promise((resolve) => this.onNextExclusiveRelease(resolve));
		}
		#getSuspendedTaskMeta(taskID) {
			let metas = [...this.#$8b.values()].filter((meta) => meta.thread.taskID() === taskID);
			return metas.find((meta) => meta.cancellable && this.suspendedThreadReady(meta.thread)) ?? metas[0];
		}
		suspendTask(args) {
			let { task, ...opts } = args;
			task.endInitialInvocationOnBlock();
			return this.suspendThread({
				thread: task.defaultThread(),
				...opts
			});
		}
		resumeTaskByID(taskID) {
			let meta = this.#getSuspendedTaskMeta(taskID);
			return meta ? this.resumeThread(meta.thread) : !1;
		}
		suspendedTaskReady(taskID) {
			let meta = this.#getSuspendedTaskMeta(taskID);
			return meta ? this.suspendedThreadReady(meta.thread) : !1;
		}
		suspendedTaskCancellable(taskID) {
			return !!this.#getSuspendedTaskMeta(taskID)?.cancellable;
		}
		isTaskSuspended(taskID) {
			return !!this.#getSuspendedTaskMeta(taskID);
		}
		*suspendedTaskMetas() {
			for (let meta of this.#$8b.values()) yield {
				...meta,
				task: meta.thread.task()
			};
		}
		noteUnresolvedExit(task) {
			this.#$96.add(task);
			$cm$checkForDeadlock(this.#$16.deadlock);
		}
		*unresolvedExitedTasks() {
			for (let task of this.#$96) {
				let root = task.getRootTask();
				root.isResolvedState() || root.isRejected() ? this.#$96.delete(task) : yield task;
			}
		}
		#removeSuspendedThreadMeta(thread) {
			let meta = this.#$8b.get(thread);
			this.#$8b.delete(thread);
			return meta;
		}
		suspendThread(args) {
			let { thread, readyFn, cancellable, onResume, suspended = !1, switching = !1 } = args;
			if (thread.componentIdx() !== this.#$15) throw Error("assert: thread component idx should match async state");
			if (this.#$8b.has(thread)) throw Error(`thread [${thread.id()}] already suspended`);
			let promise;
			let resume;
			if (onResume) resume = () => onResume(!thread.isCancelled() && !thread.isRejected() && !this.isTrapped());
			else {
				let resolvers = $cm$promiseWithResolvers();
				promise = resolvers.promise;
				resume = () => resolvers.resolve(!thread.isCancelled() && !thread.isRejected() && !this.isTrapped());
			}
			if (this.#$16.storeTrap.stopped) {
				this.markTrapped(this.#$16.storeTrap.error);
				resume();
				return promise;
			}
			this.#$8b.set(thread, {
				thread,
				cancellable,
				readyFn,
				resume,
				suspended
			});
			thread.notifyProgress();
			this.runTickLoop();
			$cm$checkForDeadlock(this.#$16.deadlock);
			switching || this.checkSyncCallBlocked();
			return promise;
		}
		resumeThread(thread) {
			let meta = this.#removeSuspendedThreadMeta(thread);
			if (!meta) return !1;
			meta.resume();
			return !0;
		}
		markThreadReady(thread) {
			let meta = this.#$8b.get(thread);
			if (!meta || !meta.suspended) return !1;
			meta.suspended = !1;
			meta.readyFn = () => !0;
			this.runTickLoop();
			return !0;
		}
		isThreadSuspended(thread) {
			return this.#$8b.get(thread)?.suspended ?? !1;
		}
		isThreadReady(thread) {
			let meta = this.#$8b.get(thread);
			return !!meta && !meta.suspended && this.suspendedThreadReady(thread);
		}
		suspendedThreadReady(thread) {
			let meta = this.#$8b.get(thread);
			if (!meta) return !1;
			if (!meta.readyFn) throw Error(`suspended thread [${thread.id()}] is missing a readiness function`);
			if (this.isTrapped() || meta.thread.isRejected()) return !0;
			if (!meta.readyFn()) return !1;
			if (!meta.thread.isImplicit()) return !0;
			let task = meta.thread.task();
			return !task.needsExclusiveLock() || !this.isExclusivelyLocked() || this.exclusivelyLockedBy(task.id());
		}
		addPendingTaskStart() {
			this.#$62++;
		}
		removePendingTaskStart() {
			this.#$62--;
		}
		hasPendingSchedulerWork() {
			if (this.#$62 > 0) return !0;
			if (this.#$4e) return !0;
			if (this.#$8b.size === 0 || this.#heldBySyncCall()) return !1;
			for (let meta of this.#$8b.values()) if (this.suspendedThreadReady(meta.thread)) return !0;
			return !1;
		}
		hasSyncCallCandidate() {
			for (let thread of this.#$8b.keys()) {
				if (!thread.hasIndex()) continue;
				if (this.suspendedThreadReady(thread)) return !0;
			}
			return !1;
		}
		hasRunningStackWithin(call) {
			if (this.#$62 > 0 || this.#$4e) return !0;
			let data = this.threads.data();
			for (let i = 2; i < data.length; i += 2) {
				let thread = data[i];
				if (typeof thread != "object" || !thread) continue;
				if (this.#$8b.has(thread) || !$cm$isWithinSyncCall(thread.task(), call)) continue;
				let callee = thread.awaitedCallee();
				if (callee !== null && !this.#calleeLetsCallerRun(callee)) continue;
				return !0;
			}
			return !1;
		}
		#calleeLetsCallerRun(callee) {
			if (callee.isResolvedState() || callee.isRejected()) return !0;
			if (callee.hasEntered()) return !1;
			for (let state of this.#$16.deadlock.asyncState.values()) if (state.componentIdx() === callee.componentIdx()) return !state.isTaskSuspended(callee.id());
			return !0;
		}
		checkSyncCallBlocked() {
			return $cm$checkSyncCallBlocked(this.#$16.deadlock);
		}
		beginSyncCall(task) {
			this.#$16.deadlock.storeAsyncState.syncCalls.push({
				componentIdx: this.#$15,
				task
			});
		}
		endSyncCall(task) {
			let storeAsyncState = this.#$16.deadlock.storeAsyncState;
			let syncCalls = storeAsyncState.syncCalls;
			if (syncCalls.length === 1 && syncCalls[0].task === task) syncCalls.pop();
			else {
				let idx = syncCalls.findIndex((call) => call.task === task);
				if (idx === -1) return;
				syncCalls.splice(idx, 1);
			}
			let top = syncCalls.at(-1);
			let held = storeAsyncState.heldResumptions;
			for (let i = 0; i < held.length;) {
				let { task: heldTask, resume } = held[i];
				if (top !== void 0 && !$cm$isWithinSyncCall(heldTask, top)) {
					i++;
					continue;
				}
				held.splice(i, 1);
				resume();
			}
			for (let state of this.#$16.deadlock.asyncState.values()) state.hasPendingSchedulerWork() && state.runTickLoop();
		}
		resumeWhenNotHeld(task, resume) {
			let storeAsyncState = this.#$16.deadlock.storeAsyncState;
			let call = storeAsyncState.syncCalls.at(-1);
			if (call === void 0 || task == null || $cm$isWithinSyncCall(task, call)) {
				resume();
				return;
			}
			storeAsyncState.heldResumptions.push({
				task,
				resume
			});
		}
		#heldBySyncCall() {
			let top = this.#$16.deadlock.storeAsyncState.syncCalls.at(-1);
			return top !== void 0 && top.componentIdx !== this.#$15;
		}
		stop() {
			this.#$92?.();
			this.#$92 = null;
			this.abandonLockWaiters();
			this.abandonEntrySlotWaiters();
			let held = this.#$16.deadlock.storeAsyncState.heldResumptions;
			for (let i = 0; i < held.length;) {
				if (held[i].task.componentIdx() !== this.#$15) {
					i++;
					continue;
				}
				let [{ resume }] = held.splice(i, 1);
				resume();
			}
			for (let thread of [...this.#$8b.keys()]) this.resumeThread(thread);
		}
		runTickLoop() {
			if (this.#$16.storeTrap.stopped || this.#$92 !== null) return;
			let run = () => {
				if (this.#$16.storeTrap.stopped) {
					this.#$92 = null;
					return;
				}
				let result = this.tick();
				if (this.#$16.storeTrap.stopped || result === $cm$TICK_DONE) {
					this.#$92 = null;
					return;
				}
				result === $cm$TICK_IDLE && $cm$checkForDeadlock(this.#$16.deadlock);
				this.#$92 = result === $cm$TICK_RESUMED ? $cm$onNextMacrotask(run) : $cm$afterDelay(run, 10);
			};
			this.#$92 = $cm$onNextMacrotask(run);
		}
		tick() {
			let held = this.#heldBySyncCall();
			for (let [thread, meta] of this.#$8b) {
				if (!meta || !meta.readyFn) throw Error(`missing/invalid thread meta despite thread [${thread.id()}] being present`);
				if (this.isTrapped() || meta.thread.isRejected()) {
					this.resumeThread(thread);
					return $cm$TICK_RESUMED;
				}
				if (held || !this.suspendedThreadReady(thread)) continue;
				this.resumeThread(thread);
				return $cm$TICK_RESUMED;
			}
			return this.#$8b.size > 0 ? $cm$TICK_IDLE : $cm$TICK_DONE;
		}
		createWaitable(args) {
			let Waitable = this.#$16.Waitable;
			if (!Waitable) throw TypeError("this component state does not support waitables");
			return new Waitable({ target: args?.target });
		}
	};
}
let $cm$sharedComponentAsyncState;
function $cm$initializeComponentAsyncStateClass(context) {
	let ComponentAsyncState = $cm$sharedComponentAsyncState ??= $cm$defineComponentAsyncState();
	class ContextComponentAsyncState extends ComponentAsyncState {
		constructor(options) {
			super(context, options);
		}
	}
	return $cm$withConstructorStatics(ContextComponentAsyncState, {
		EVENT_HANDLER_EVENTS: {
			value: [...ComponentAsyncState.EVENT_HANDLER_EVENTS],
			enumerable: !0
		},
		TickResult: {
			value: { ...ComponentAsyncState.TickResult },
			enumerable: !0
		}
	});
}
const $cm$postReturnTrap = (context, componentIdx, error) => {
	let trap;
	if (error instanceof context.RuntimeError) trap = error;
	else {
		let message = /call stack|stack overflow|too much recursion/i.test(error?.message ?? "") ? context.stackOverflow : context.uncaughtException;
		trap = new context.RuntimeError(message, { cause: error });
	}
	$cm$getOrCreateAsyncState(context.lookup, componentIdx).markTrapped(trap);
	return trap;
};
function $cm$getCurrentTask(_context, componentIdx, taskID) {
	if (componentIdx == null) throw Error("missing component idx");
	let taskMetas = _context.tasks.get(componentIdx);
	if (taskMetas === void 0 || taskMetas.length === 0) return;
	let last = taskMetas[taskMetas.length - 1];
	if (taskID) return last.task.id() === taskID ? last : taskMetas.find((meta) => meta.task.id() === taskID);
	let current = _context.registers[$cm$registerSlot(componentIdx)];
	if (current && current.taskID !== void 0) {
		let currentMeta = last.task.id() === current.taskID ? last : taskMetas.find((meta) => meta.task.id() === current.taskID);
		if (currentMeta) return currentMeta;
	}
	let taskMeta = taskMetas[taskMetas.length - 1];
	if (!taskMeta || !taskMeta.task) return;
	return taskMeta;
}
function $cm$createNewCurrentImplicitThread(_context, args) {
	let { componentIdx, isAsync, isManualAsync, preserveFutureResult, entryFnName, callbackFnName, getCallbackFn, stringEncoding, errHandling, getCalleeParamsFn, resultPtr, callingWasmExport, indexOnEntry } = args;
	if (componentIdx == null) throw Error("missing/invalid component instance index while starting task");
	let taskMetas = _context.tasks.get(componentIdx);
	let callbackFn = getCallbackFn ? getCallbackFn() : null;
	let newTask = new _context.AsyncTask({
		componentIdx,
		isAsync,
		isManualAsync,
		preserveFutureResult,
		entryFnName,
		callbackFn,
		callbackFnName,
		stringEncoding,
		getCalleeParamsFn,
		resultPtr,
		errHandling,
		callingWasmExport
	});
	let thread = newTask.addThread(new _context.AsyncThread({
		componentIdx,
		task: newTask
	}), { indexOnEntry });
	let newTaskID = newTask.id();
	let newTaskMeta = {
		id: newTaskID,
		componentIdx,
		task: newTask
	};
	_context.taskIds.push(newTaskID);
	_context.componentIdxs.push(componentIdx);
	if (taskMetas) taskMetas.push(newTaskMeta);
	else {
		taskMetas = [newTaskMeta];
		_context.tasks.set(componentIdx, [newTaskMeta]);
	}
	return {
		task: newTask,
		taskID: newTaskID,
		thread,
		threadID: thread.id()
	};
}
function $cm$clearCurrentThread(_context, componentIdx, taskID, options = {}) {
	if (componentIdx == null) throw Error("missing/invalid component instance index while ending current task");
	let tasks = _context.tasks.get(componentIdx);
	if (!tasks || !Array.isArray(tasks)) throw Error("missing/invalid tasks for component instance while ending task");
	if (tasks.length == 0) throw Error(`no current tasks for component instance [${componentIdx}] while ending task`);
	let lastIdx = tasks.length - 1;
	let taskIdx = taskID === void 0 || tasks[lastIdx].id === taskID ? lastIdx : tasks.findIndex((meta) => meta.id === taskID);
	if (taskIdx === -1) return;
	let taskMeta = tasks[taskIdx];
	if (!options.preserveTask) {
		taskIdx === lastIdx ? tasks.pop() : tasks.splice(taskIdx, 1);
		_context.checkIdle?.();
	}
	let { taskIds, componentIdxs } = _context;
	if (taskIds.length > 0 && taskIds[taskIds.length - 1] === taskMeta.id) {
		taskIds.pop();
		componentIdxs.pop();
	} else {
		let globalTaskIdx = taskIds.lastIndexOf(taskMeta.id);
		if (globalTaskIdx !== -1) {
			taskIds.splice(globalTaskIdx, 1);
			componentIdxs.splice(globalTaskIdx, 1);
		}
	}
	return taskMeta.task;
}
const $cm$RESOURCE_TABLE_OWN = 2 ** 32;
const $cm$MAX_HANDLE_INDEX = 2 ** 28 - 1;
const $cm$tableGet = (context, table, handle) => {
	let scope = table[handle * 2];
	let value = $cm$checkedEntryValue(context, table, handle, scope);
	let own = value >= $cm$RESOURCE_TABLE_OWN;
	return {
		rep: own ? value - $cm$RESOURCE_TABLE_OWN : value,
		scope,
		own
	};
};
const $cm$tableFlag = $cm$RESOURCE_TABLE_FLAG;
const $cm$tableOwn = $cm$RESOURCE_TABLE_OWN;
const $cm$initializeHandleIndexSpaces = () => new Map();
const $cm$initializeHandleTables = () => [];
const $cm$initializeCurrentBorrows = () => ({ borrows: [] });
const $cm$initializeResourceScopeCounter = () => ({ value: 0 });
const $cm$initializeResourceScopeTasks = () => new Map();
const $cm$getHandleIndexSpace = (spaces, key) => {
	let space = spaces.get(key);
	if (space === void 0) {
		space = {
			next: 1,
			free: [],
			alloc() {
				if (this.free.length > 0) return this.free.pop();
				if (this.next > $cm$MAX_HANDLE_INDEX) throw new WebAssembly.RuntimeError("handle table full");
				return this.next++;
			},
			release(index) {
				this.free.push(index);
			}
		};
		spaces.set(key, space);
	}
	return space;
};
const $cm$tableCreateOwn = (spaces, table, rep, trackRep = !0) => {
	rep >>>= 0;
	trackRep && table._createdReps.add(rep);
	let handle = $cm$getHandleIndexSpace(spaces, table._componentIdx ?? table).alloc();
	table[handle * 2] = 0;
	table[handle * 2 + 1] = rep + $cm$RESOURCE_TABLE_OWN;
	return handle;
};
const $cm$tableRemove = (context, table, handle, requireOwn = !1) => {
	let scope = table[handle * 2];
	let value = $cm$checkedEntryValue(context, table, handle, scope);
	let own = value >= $cm$RESOURCE_TABLE_OWN;
	let rep = own ? value - $cm$RESOURCE_TABLE_OWN : value;
	if (requireOwn && !own) throw new context.RuntimeError("cannot lift a borrow handle as own");
	if (own && scope !== 0) throw new context.RuntimeError("cannot remove owned resource while borrowed");
	let borrowTask = own ? void 0 : context.scopeTasks.get(scope);
	table[handle * 2] = $cm$RESOURCE_TABLE_FLAG;
	table[handle * 2 + 1] = 0;
	$cm$getHandleIndexSpace(context.indexSpaces, table._componentIdx ?? table).release(handle);
	borrowTask?.removeBorrowedHandle();
	return {
		rep,
		scope,
		own
	};
};
const $cm$isUint8 = (value) => typeof value == "number" && value === (value & 255);
const $cm$isUint16 = (value) => typeof value == "number" && value === (value & 65535);
const $cm$isInt32 = (value) => typeof value == "number" && value === (value | 0);
const $cm$isUint32 = (value) => typeof value == "number" && value === value >>> 0;
const $cm$isUint64 = (value) => typeof value == "bigint" && value === BigInt.asUintN(64, value);
function $cm$invalidNumericPrimitive(type, value) {
	throw TypeError(`invalid ${type} value [${value}]`);
}
const $cm$toInt32 = (context, value) => {
	context.strict && !$cm$isInt32(value) && $cm$invalidNumericPrimitive("s32", value);
	return value | 0;
};
const $cm$toUint32 = (context, value) => {
	context.strict && !$cm$isUint32(value) && $cm$invalidNumericPrimitive("u32", value);
	return value >>> 0;
};
const $cm$toUint64 = (context, value) => {
	let converted = BigInt(value);
	context.strict && !$cm$isUint64(converted) && $cm$invalidNumericPrimitive("u64", converted);
	return BigInt.asUintN(64, converted);
};
const $cm$emptyFunc = () => {};
const $cm$initializeDataViewCache = () => ({ view: new DataView(new ArrayBuffer(0)) });
const $cm$dataView = (context, memory) => context.view.buffer === memory.buffer ? context.view : context.view = new DataView(memory.buffer);
const $cm$nonAscii = /[^\x00-\x7f]/;
function $cm$requireString(value) {
	if (typeof value != "string") throw TypeError("expected a string, received [" + typeof value + "]");
	return value;
}
function $cm$utf8Size(s) {
	if (s.length >= 256 && !$cm$nonAscii.test(s)) return s.length;
	let len = 0;
	for (let i = 0; i < s.length; i++) {
		let ch = s.charCodeAt(i);
		if (ch < 128) len += 1;
		else if (ch < 2048) len += 2;
		else if (ch >= 55296 && ch <= 56319 && i + 1 < s.length && (s.charCodeAt(i + 1) & 64512) == 56320) {
			len += 4;
			i++;
		} else len += 3;
	}
	return len;
}
const $cm$initializeUtf8Decoder = () => new TextDecoder("utf-8", {
	fatal: !0,
	ignoreBOM: !0
});
const $cm$initializeUtf16Decoder = () => new TextDecoder("utf-16", {
	fatal: !0,
	ignoreBOM: !0
});
const $cm$initializeUtf8Encoder = () => new TextEncoder();
const $cm$initializeUtf16Encoding = () => ({ littleEndian: new Uint8Array(new Uint16Array([1]).buffer)[0] === 1 });
function $cm$writeUtf16(context, str, ptr, memory) {
	let len = str.length;
	let out = new Uint16Array(memory.buffer, ptr, len);
	for (let i = 0; i < len; i++) {
		let ch = str.charCodeAt(i);
		if ((ch & 63488) == 55296) {
			if (ch < 56320 && i + 1 < len && (str.charCodeAt(i + 1) & 64512) == 56320) {
				out[i++] = ch;
				ch = str.charCodeAt(i);
			} else ch = 65533;
		}
		out[i] = ch;
	}
	if (!context.littleEndian) for (let i = 0; i < len; i++) out[i] = (out[i] & 255) << 8 | out[i] >>> 8;
	return {
		ptr,
		len
	};
}
function $cm$writeUtf8(encoder, s, ptr, len, memory, shortAscii = !1) {
	let out = new Uint8Array(memory.buffer, ptr, len);
	if (shortAscii && len <= 32 && len === s.length) {
		for (let i = 0; i < len; i++) out[i] = s.charCodeAt(i);
		return {
			ptr,
			len
		};
	}
	let { read, written } = encoder.encodeInto(s, out);
	(read !== s.length || written !== len) && $cm$finishUtf8(s, read, out, written);
	return {
		ptr,
		len
	};
}
function $cm$finishUtf8(s, read, out, written) {
	let failure = "failed to encode whole string";
	if (read >>> 0 !== read || read > s.length || written >>> 0 !== written || written > out.length) throw Error(failure);
	if (read > 0 && (s.charCodeAt(read - 1) & 64512) == 55296 && (s.charCodeAt(read) & 64512) == 56320) throw Error(failure);
	for (let i = read; i < s.length; i++) {
		let scalar = s.charCodeAt(i);
		let size = 3;
		if (scalar < 128) size = 1;
		else if (scalar < 2048) size = 2;
		else if ((scalar & 63488) == 55296) {
			let next = s.charCodeAt(i + 1);
			if (scalar < 56320 && (next & 64512) == 56320) {
				scalar = 65536 + (scalar - 55296 << 10) + (next - 56320);
				size = 4;
				i++;
			} else scalar = 65533;
		}
		if (written + size > out.length) throw Error(failure);
		if (size === 1) {
			out[written++] = scalar;
			continue;
		}
		if (size === 2) out[written++] = 192 | scalar >> 6;
		else if (size === 3) out[written++] = 224 | scalar >> 12;
		else {
			out[written++] = 240 | scalar >> 18;
			out[written++] = 128 | scalar >> 12 & 63;
		}
		size > 2 && (out[written++] = 128 | scalar >> 6 & 63);
		out[written++] = 128 | scalar & 63;
	}
	if (written !== out.length) throw Error(failure);
}
const $cm$utf16Encode = (context, value, realloc, memory) => {
	let str = $cm$requireString(value);
	return $cm$writeUtf16(context, str, realloc(0, 0, 2, str.length * 2), memory);
};
const $cm$utf8Encode = (encoder, value, realloc, memory, shortAscii = !1) => {
	let s = $cm$requireString(value);
	if (s.length === 0) return {
		ptr: 1,
		len: 0
	};
	let len = $cm$utf8Size(s);
	return $cm$writeUtf8(encoder, s, realloc(0, 0, 1, len), len, memory, shortAscii);
};
const $cm$compactUtf16Decode = (decoder, memory, ptr, taggedLength) => {
	ptr >>>= 0;
	taggedLength >>>= 0;
	if (ptr % 2 != 0) throw RangeError("unaligned compact UTF-16 string");
	if (taggedLength & 2147483648) return decoder.decode(new Uint8Array(memory.buffer, ptr, (taggedLength & 2147483647) * 2));
	let bytes = new Uint8Array(memory.buffer, ptr, taggedLength);
	let value = "";
	for (let i = 0; i < bytes.length; i += 32768) value += String.fromCharCode(...bytes.subarray(i, i + 32768));
	return value;
};
const $cm$compactUtf16Encode = (context, value, realloc, memory) => {
	if (typeof value != "string") throw TypeError("expected a string");
	if (value.length >= 2147483648) throw RangeError("compact UTF-16 string is too long");
	for (let i = 0; i < value.length; i++) if (value.charCodeAt(i) > 255) {
		let encoded = $cm$utf16Encode(context, value, realloc, memory);
		return {
			...encoded,
			len: (encoded.len | 2147483648) >>> 0
		};
	}
	let ptr = realloc(0, 0, 2, value.length) >>> 0;
	if (ptr % 2 != 0) throw RangeError("unaligned compact UTF-16 allocation");
	let bytes = new Uint8Array(memory.buffer, ptr, value.length);
	for (let i = 0; i < value.length; i++) bytes[i] = value.charCodeAt(i);
	return {
		ptr,
		len: value.length
	};
};
const $cm$MAX_LENGTH = 2 ** 28 - 1;
function $cm$defineRepTable() {
	return class RepTable {
		#$16;
		#$87;
		#$18 = [0, null];
		#$7f = 0;
		target;
		#$82 = null;
		constructor(context, store, args) {
			this.#$16 = context;
			this.#$87 = store;
			this.target = args?.target;
			this.#$82 = args?.space ?? null;
		}
		data() {
			return this.#$18;
		}
		#slot(rep) {
			if (!Number.isInteger(rep) || rep <= 0 || rep > $cm$MAX_LENGTH) return -1;
			let idx = rep * 2;
			return idx < this.#$18.length ? idx : -1;
		}
		insert(val) {
			if (this.#$82 !== null) {
				let rep = this.#$82.alloc();
				this.#$18[rep * 2] = val;
				this.#$18[rep * 2 + 1] = null;
				this.#$7f += 1;
				return rep;
			}
			let freeIdx = this.#$18[0];
			if (freeIdx === 0) {
				let rep = this.#$18.length >> 1;
				if (rep > $cm$MAX_LENGTH) throw new this.#$16.RuntimeError("handle table full");
				this.#$18.push(val);
				this.#$18.push(null);
				this.#$7f += 1;
				return rep;
			}
			let placementIdx = freeIdx * 2;
			SAFETY: if (this.#$18[placementIdx] !== this.#$87.free) throw Error("corrupt rep table freelist: head does not point at a freed slot");
			this.#$18[0] = this.#$18[placementIdx + 1];
			this.#$18[placementIdx] = val;
			this.#$18[placementIdx + 1] = null;
			this.#$7f += 1;
			return freeIdx;
		}
		get(rep) {
			if (rep === 0) throw new this.#$16.RuntimeError("invalid resource rep during get, (cannot be 0)");
			let baseIdx = this.#slot(rep);
			if (baseIdx < 0) return;
			let val = this.#$18[baseIdx];
			if (val === this.#$87.free) return;
			return val;
		}
		contains(rep) {
			if (rep === 0) throw new this.#$16.RuntimeError("invalid resource rep during contains, (cannot be 0)");
			let baseIdx = this.#slot(rep);
			if (baseIdx < 0) return !1;
			let val = this.#$18[baseIdx];
			return val !== this.#$87.free && !!val;
		}
		remove(rep) {
			if (rep === 0) throw new this.#$16.RuntimeError("invalid resource rep during remove, (cannot be 0)");
			let baseIdx = this.#slot(rep);
			if (baseIdx < 0) throw new this.#$16.RuntimeError(`unknown handle index ${rep >>> 0}`);
			if (this.#$82 !== null) {
				let val = this.#$18[baseIdx];
				if (val === void 0 || val === this.#$87.free) throw new this.#$16.RuntimeError(`unknown handle index ${rep >>> 0}`);
				this.#$18[baseIdx] = this.#$87.free;
				this.#$18[baseIdx + 1] = null;
				--this.#$7f;
				this.#$82.release(rep);
				return val;
			}
			let val = this.#$18[baseIdx];
			if (val === this.#$87.free) throw new this.#$16.RuntimeError(`double removal of rep [${rep >>> 0}] (already freed)`);
			this.#$18[baseIdx] = this.#$87.free;
			this.#$18[baseIdx + 1] = this.#$18[0];
			this.#$18[0] = rep;
			--this.#$7f;
			return val;
		}
		size() {
			return this.#$7f;
		}
		clear() {
			if (this.#$82) for (let rep = 1; rep < this.#$18.length / 2; rep++) this.#$18[rep * 2 + 1] === null && this.#$18[rep * 2] !== this.#$87.free && this.#$82.release(rep);
			this.#$7f = 0;
			this.#$18 = [0, null];
		}
	};
}
let $cm$sharedRepTable;
function $cm$initializeRepTableClass(context) {
	let RepTable = $cm$sharedRepTable ??= $cm$defineRepTable();
	let store = { free: Symbol("RepTable.free") };
	class ContextRepTable extends RepTable {
		constructor(options) {
			super(context, store, options);
		}
	}
	return $cm$withConstructorStatics(ContextRepTable, { FREE: {
		value: store.free,
		enumerable: !0
	} });
}
const $cm$initializeAsyncDeterminism = (mode) => mode;
const $cm$initializeRuntimeErrorConstructor = (platform) => platform.RuntimeError;
const $cm$initializeComponentErrorClass = () => {
	class ComponentError extends Error {
		constructor(value) {
			let enumerable = typeof value != "string";
			super(enumerable ? `${String(value)} (see error.payload)` : value);
			Object.defineProperty(this, "payload", {
				value,
				enumerable
			});
		}
	}
	return ComponentError;
};
const $cm$initializeSymbolCabiDispose = () => Symbol.for("cabiDispose");
const $cm$initializeSymbolResourceHandle = () => Symbol("handle");
const $cm$initializeSymbolResourceRep = () => Symbol.for("cabiRep");
const $cm$initializeSymbolDispose = () => Symbol.dispose || Symbol.for("dispose");
const $cm$initializeEndianness = () => new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;
const $cm$initializeHasOwnProperty = () => Object.prototype.hasOwnProperty;
const $cm$initializeAsyncEventCodes = () => ({
	NONE: 0,
	SUBTASK: 1,
	STREAM_READ: 2,
	STREAM_WRITE: 3,
	FUTURE_READ: 4,
	FUTURE_WRITE: 5,
	TASK_CANCELLED: 6
});
const $cm$initializeComponentMemoryMap = () => new Map();
const $cm$initializeFileCompileCache = (nodejsCompat) => ({
	node: !!(nodejsCompat && globalThis.process?.versions?.node),
	fs: void 0
});
const $cm$coinFlip = () => Math.random() > .5;
const $cm$fetchCompile = async (context, url) => {
	if (url.protocol === "file:" && context.nodejsCompat && context.fileCache.node) {
		let moduleUrl = new URL("node:fs/promises");
		context.fileCache.fs ??= await import(moduleUrl.href);
		return context.WebAssembly.compile(await context.fileCache.fs.readFile(url));
	}
	return fetch(url).then(context.WebAssembly.compileStreaming);
};
const $cm$getErrorPayload = (hasOwnProperty, error) => {
	if (error && hasOwnProperty.call(error, "payload")) return error.payload;
	if (error instanceof Error) throw error;
	return error;
};
const $cm$disposeHostValue = (disposeSymbol, value, disposeFn) => {
	if (!disposeFn) {
		if (value === null || typeof value != "object" && typeof value != "function") return;
		let disposable = value;
		if (typeof Symbol.asyncDispose == "symbol" && typeof disposable[Symbol.asyncDispose] == "function") disposeFn = disposable[Symbol.asyncDispose];
		else if (typeof disposable[disposeSymbol] == "function") disposeFn = disposable[disposeSymbol];
		else return;
	}
	let dispose = disposeFn;
	let report = (error) => console.error("[jco] error while disposing discarded host value", error);
	queueMicrotask(() => {
		try {
			let result = dispose.call(value);
			result && typeof result.then == "function" && result.then(void 0, report);
		} catch (error) {
			report(error);
		}
	});
};
function $cm$lookupMemories(map, args) {
	let { componentIdx } = args ?? {};
	if (args.componentIdx === void 0) throw TypeError("missing component idx");
	let metas = map.get(componentIdx);
	if (!metas) return [];
	return args.memoryIdx === void 0 ? Object.values(metas) : metas[args.memoryIdx]?.memory;
}
function $cm$defineWaitable() {
	return class Waitable {
		#$15;
		#$60 = null;
		#$67;
		#$71;
		#$6b;
		#$99 = null;
		#$33 = !1;
		#idx = null;
		target;
		constructor(args) {
			let { componentIdx } = args;
			this.#$15 = componentIdx;
			this.target = args.target;
			this.#resetPromise();
		}
		componentIdx() {
			return this.#$15;
		}
		isInSet() {
			return this.#$99 !== null;
		}
		hasSyncWaiter() {
			return this.#$33;
		}
		setSyncWaiter(value) {
			this.#$33 = value;
		}
		idx() {
			return this.#idx;
		}
		setIdx(idx) {
			if (idx === 0) throw Error("waitable idx cannot be zero");
			this.#idx = idx;
		}
		setTarget(tgt) {
			this.target = tgt;
		}
		#resetPromise() {
			let { promise, resolve, reject } = $cm$promiseWithResolvers();
			this.#$67 = promise;
			this.#$71 = resolve;
			this.#$6b = reject;
		}
		resolve() {
			this.#$71();
		}
		reject(err) {
			this.#$6b(err);
		}
		promise() {
			return this.#$67;
		}
		hasPendingEvent() {
			return this.#$60 !== null;
		}
		setPendingEvent(fn) {
			this.#$60 = fn;
		}
		getPendingEvent() {
			if (this.#$60 === null) return null;
			let eventFn = this.#$60;
			this.#$60 = null;
			let e = eventFn();
			this.#resetPromise();
			return e;
		}
		join(waitableSet) {
			if (waitableSet === void 0) throw TypeError("waitable set must be not be undefined");
			this.#$99 && this.#$99.removeWaitable(this);
			this.#$99 = waitableSet;
			waitableSet && waitableSet.addWaitable(this);
		}
		drop() {
			this.join(null);
		}
		async waitForPendingEvent(args) {
			let { cstate } = args;
			if (!cstate) throw TypeError("missing component state");
			if (this.#$99 !== null || this.#$33) throw Error("waitable is already in a set/has a sync waiter");
			this.#$33 = !0;
			try {
				await cstate.waitUntil({
					cancellable: !1,
					readyFn: () => this.hasPendingEvent()
				});
			} finally {
				this.#$33 = !1;
			}
		}
	};
}
let $cm$sharedWaitable;
function $cm$initializeWaitableClass() {
	let Waitable = $cm$sharedWaitable ??= $cm$defineWaitable();
	return class StoreWaitable extends Waitable {};
}
const $cm$initializeTasksByComponent = () => new Map();
const $cm$initializeCurrentTaskIds = () => [];
const $cm$initializeCurrentComponentIdxs = () => [];
const $cm$initializeCurrentTaskMayBlock = (platform) => {
	if (platform === !1) return !1;
	let Global = platform.Global;
	if (!Global) throw TypeError("async task registers require WebAssembly.Global");
	return new Global({
		value: "i32",
		mutable: !0
	}, 0);
};
function $cm$resolveThread(context, meta) {
	if (!meta || meta.componentIdx === -1 || !meta.threadID) return;
	let { threads } = $cm$getOrCreateAsyncState(context.lookup, meta.componentIdx);
	let thread = threads.get(meta.threadID);
	return thread && thread.taskID() === meta.taskID ? thread : void 0;
}
function $cm$loadSlots(globals, next) {
	let previous = globals.storage;
	if (previous === next) return;
	for (let slot = 0; slot < 2; slot++) {
		previous !== void 0 && (previous[slot] = globals.slots[slot].value);
		next !== void 0 && (globals.slots[slot].value = next[slot]);
	}
	globals.storage = next;
	globals.loaded.value = next === void 0 ? 0 : 1;
}
function $cm$syncInstance(context, globals) {
	let { registers } = context;
	if (registers.freshContextSlots !== void 0) {
		$cm$loadSlots(globals, void 0);
		return;
	}
	let own = $cm$resolveThread(context, registers[globals.componentIdx]);
	globals.followsExecutingTask = own === void 0;
	let thread = own ?? $cm$resolveThread(context, registers.current);
	$cm$loadSlots(globals, thread?.componentIdx() === globals.componentIdx ? thread.storage : void 0);
}
function $cm$syncContextSlots(registers) {
	let state = registers.contextSlots;
	if (state === void 0) return;
	for (let globals of state.components) $cm$syncInstance(state.context, globals);
}
function $cm$guardCannotLeave(context, componentIdx, fn, freshContextSlots = !1) {
	let { registers } = context;
	return (...args) => {
		let state = $cm$getOrCreateAsyncState(context.lookup, componentIdx);
		let previousMayLeave = state.mayLeave;
		state.mayLeave = !1;
		if (freshContextSlots) {
			let slots = [0, 0];
			registers.freshContextSlots = slots;
			let globals = registers.contextSlots?.components.find((other) => other.componentIdx === componentIdx);
			globals !== void 0 && $cm$loadSlots(globals, slots);
		}
		try {
			return fn(...args);
		} finally {
			freshContextSlots && (registers.freshContextSlots = void 0);
			state.mayLeave = previousMayLeave;
		}
	};
}
const $cm$NONE$1 = [];
const $cm$TASK_INITIAL = "initial";
const $cm$TASK_CANCEL_PENDING = "cancel-pending";
const $cm$TASK_CANCEL_DELIVERED = "cancel-delivered";
const $cm$TASK_RESOLVED = "resolved";
function $cm$defineAsyncTask() {
	return class AsyncTask {
		#$16;
		#$87;
		static State = {
			INITIAL: $cm$TASK_INITIAL,
			CANCELLED: "cancelled",
			CANCEL_PENDING: $cm$TASK_CANCEL_PENDING,
			CANCEL_DELIVERED: $cm$TASK_CANCEL_DELIVERED,
			RESOLVED: $cm$TASK_RESOLVED
		};
		static BlockResult = {
			CANCELLED: "block.cancelled",
			NOT_CANCELLED: "block.not-cancelled"
		};
		#id;
		#$15;
		#$85;
		#$44;
		#$46;
		#$c = !0;
		#$4d = !1;
		#$65;
		#$22;
		#$59 = null;
		#$66 = null;
		#$11;
		#$72;
		#$6c;
		#$13 = !1;
		#$14;
		#$12 = !1;
		#$6d = !1;
		#$27;
		#$73;
		#$53 = null;
		#$52 = null;
		#$4c = void 0;
		#$8 = null;
		#$9 = null;
		#$63 = null;
		#$2d = null;
		#$a = null;
		#$36 = !1;
		#$2a = !1;
		#$8c = !1;
		#$7c = null;
		#$7d = null;
		#$5b = null;
		#$25;
		#$7b = null;
		#$78;
		#$75 = 0;
		#$76 = null;
		#$77 = !1;
		#$8a = null;
		#$29;
		#$91;
		#$20 = !1;
		#$28 = !1;
		#$26 = null;
		get storage() {
			return this.defaultThread().storage;
		}
		cancelled = !1;
		cancelRequested = !1;
		alwaysTaskReturn = !1;
		returnCalls = 0;
		tmpRetI64HighBits = 0;
		constructor(context, store, opts) {
			this.#$16 = context;
			this.#$87 = store;
			this.#id = ++store.id;
			this.#$78 = ++this.#$16.scopeCounter.value;
			store.scopeTasks?.set(this.#$78, this);
			if (opts?.componentIdx === void 0) throw TypeError("missing component id during task creation");
			this.#$15 = opts.componentIdx;
			this.#$85 = $cm$TASK_INITIAL;
			this.#$44 = opts.isAsync ?? !1;
			this.#$46 = opts.isManualAsync ?? !1;
			this.#$65 = opts.preserveFutureResult ?? !1;
			this.#$22 = opts.entryFnName;
			this.#$c = opts.callingWasmExport !== !1;
			if (this.#$44 || this.#$46) {
				this.#ensureCompletionPromise();
				(this.#$59 ??= []).push((results) => {
					if (this.#$5b !== null) return;
					this.#$14 = results;
					this.#$12 = !0;
				});
			}
			opts.callbackFn && (this.#$8 = opts.callbackFn);
			opts.callbackFnName && (this.#$9 = opts.callbackFnName);
			opts.getCalleeParamsFn && (this.#$2d = opts.getCalleeParamsFn);
			opts.parentSubtask && (this.#$5b = opts.parentSubtask);
			opts.errHandling && (this.#$25 = opts.errHandling);
			opts.stringEncoding && (this.#$7d = opts.stringEncoding);
		}
		taskState() {
			return this.#$85;
		}
		id() {
			return this.#id;
		}
		componentIdx() {
			return this.#$15;
		}
		entryFnName() {
			return this.#$22;
		}
		resourceScopeId() {
			return this.#$78;
		}
		addBorrowedHandle() {
			if (this.#$77) throw Error("cannot add a borrow to an exited resource scope");
			this.#$75++;
		}
		removeBorrowedHandle() {
			if (this.#$75 === 0) throw Error("resource borrow count underflow");
			this.#$75--;
		}
		addResourceLender(table, handle) {
			if (this.#$77) throw Error("cannot add a lender to an exited resource scope");
			(this.#$76 ??= []).push({
				table,
				handle
			});
		}
		validateResourceBorrowScope() {
			if (this.#$77) return;
			if (this.#$16.storeTrap.stopped) {
				this.#$76 = null;
				this.#$77 = !0;
				this.#$87.scopeTasks?.delete(this.#$78);
				return;
			}
			if (this.#$75 !== 0) throw new this.#$16.RuntimeError("borrow handles still remain at the end of the call");
			for (let { table, handle } of this.#$76 ?? $cm$NONE$1) {
				let idx = handle * 2;
				let lendCount = table[idx];
				if (!Number.isInteger(lendCount) || lendCount <= 0 || lendCount >= 2 ** 30) throw Error("invalid resource lender state at scope exit");
				table[idx] = lendCount - 1;
			}
			this.#$76 = null;
			this.#$77 = !0;
			this.#$87.scopeTasks?.delete(this.#$78);
		}
		#ensureCompletionPromise() {
			if (this.#$11 === void 0) {
				let { promise, resolve, reject } = $cm$promiseWithResolvers();
				this.#$11 = promise;
				this.#$72 = resolve;
				this.#$6c = reject;
				promise.then($cm$emptyFunc, $cm$emptyFunc);
			}
			return this.#$11;
		}
		#settleCompletionPromise() {
			if (this.#$13 || !this.#$12) return;
			this.#$13 = !0;
			this.#ensureCompletionPromise();
			let resolve = this.#$72;
			let reject = this.#$6c;
			this.#$26 === null ? this.#$6d ? reject(this.#$14) : this.#$65 && this.#$16.FutureValue && this.#$14 instanceof this.#$16.FutureValue ? this.#$14.resolveAsValue(resolve) : resolve(this.#$14) : reject(this.#$26);
		}
		completionPromise() {
			return this.#ensureCompletionPromise();
		}
		settleCompletion() {
			this.#settleCompletionPromise();
		}
		exitPromise() {
			if (this.#$27 === void 0) {
				if (this.#$28) this.#$27 = Promise.resolve();
				else {
					let { promise, resolve } = $cm$promiseWithResolvers();
					this.#$27 = promise;
					this.#$73 = resolve;
				}
			}
			return this.#$27;
		}
		waitForProgress() {
			let { promise, resolve } = $cm$promiseWithResolvers();
			(this.#$66 ??= []).push(resolve);
			return promise;
		}
		notifyProgress() {
			let waiters = this.#$66;
			if (waiters === null) return;
			this.#$66 = null;
			for (let resolve of waiters) resolve();
		}
		isAsync() {
			return this.#$44;
		}
		isManualAsync() {
			return this.#$46;
		}
		isSync() {
			return !this.isAsync();
		}
		getErrHandling() {
			return this.#$25;
		}
		hasCallback() {
			return this.#$8 !== null;
		}
		getReturnMemoryIdx() {
			return this.#$53;
		}
		setReturnMemoryIdx(idx) {
			if (idx === null) return;
			this.#$53 = idx;
		}
		getReturnMemory() {
			return this.#$52;
		}
		getReturnStringEncoding() {
			return this.#$7d;
		}
		getLiftMemory() {
			return this.#$4c;
		}
		setLiftMemory(m) {
			this.#$4c = m;
		}
		setReturnMemory(m) {
			if (m === null) return;
			this.#$52 = m;
		}
		setReturnLowerFns(fns) {
			this.#$7b = fns;
		}
		getReturnLowerFns() {
			return this.#$7b;
		}
		setCalleeIsAsync(value) {
			if (typeof value != "boolean") throw TypeError("callee async state must be a boolean");
			this.#$a = value;
		}
		setParentSubtask(subtask) {
			if (!subtask || !this.#$16.AsyncSubtask || !(subtask instanceof this.#$16.AsyncSubtask)) return;
			if (this.#$5b) throw Error("parent subtask can only be set once");
			this.#$5b = subtask;
		}
		getParentSubtask() {
			return this.#$5b;
		}
		getRootTask() {
			let currentSubtask = this.getParentSubtask();
			let task = this;
			for (; currentSubtask;) {
				task = currentSubtask.getParentTask();
				currentSubtask = task.getParentSubtask();
			}
			return task;
		}
		setPostReturnFn(f) {
			if (!f) return;
			if (this.#$63) throw Error("postReturn fn can only be set once");
			this.#$63 = f;
		}
		setCallbackFn(f, name) {
			if (!f) return;
			if (this.#$8) throw Error("callback fn can only be set once");
			this.#$8 = f;
			this.#$9 = name;
		}
		getCallbackFnName() {
			if (!this.#$9) return;
			return this.#$9;
		}
		runCallbackFn(...args) {
			if (!this.#$8) throw Error("no callback function has been set for task");
			if (this.#$8._jcoMaySuspend === !1) return $cm$withCurrentTaskMeta(this.#$16.registers, {
				taskID: this.#id,
				threadID: this.defaultThread().id(),
				componentIdx: this.#$15,
				fn: () => this.#$8.apply(null, args)
			});
			return $cm$withCurrentTaskMetaAsync(this.#$16.registers, {
				taskID: this.#id,
				threadID: this.defaultThread().id(),
				componentIdx: this.#$15,
				fn: () => this.#$8.apply(null, args)
			});
		}
		getCalleeParams() {
			if (!this.#$2d) throw Error("missing/invalid getCalleeParamsFn");
			return this.#$2d();
		}
		mayBlock() {
			return this.isAsync() || this.isManualAsync() || this.isResolvedState() || this.#$2a;
		}
		setFuncTypeIsAsync(v) {
			this.#$2a = v;
		}
		beginSyncCall() {
			if (this.#$8c || this.#$2a || this.#$15 === -1 || this.isResolvedState()) return;
			this.#$8c = !0;
			$cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15).beginSyncCall(this);
		}
		#beginGuestSyncCall() {
			this.#$c && this.beginSyncCall();
		}
		#endSyncCall() {
			if (!this.#$8c) return;
			this.#$8c = !1;
			$cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15).endSyncCall(this);
		}
		setReturnResultTypeIdx(v) {
			this.#$7c = v;
		}
		returnResultTypeIdx() {
			return this.#$7c;
		}
		mayEnter(task) {
			let cstate = $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
			if (cstate.hasBackpressure()) return !1;
			if (!cstate.callingSyncImport()) return !1;
			if (!Reflect.get(cstate, "callingSyncExport") || task.isAsync) return !1;
			return !0;
		}
		enterSync() {
			if (this.needsExclusiveLock()) {
				let cstate = $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
				cstate.isExclusivelyLocked() ? this.#$4d = !0 : cstate.exclusiveLock(this.#id);
			}
			this.#indexImplicitThread();
			this.#beginGuestSyncCall();
			return !0;
		}
		tryEnter() {
			if (this.#$20) throw Error(`task with ID [${this.#id}] should not be entered twice`);
			if (this.deliverPendingCancel({ cancellable: !0 })) {
				this.cancel();
				return !1;
			}
			let cstate = $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
			if (!this.#isAsyncEntry()) {
				this.#$20 = !0;
				this.#indexImplicitThread();
				this.#beginGuestSyncCall();
				return !0;
			}
			if (cstate.numWaitingToEnter() > 0 || !this.#mayEnter(cstate)) return null;
			this.needsExclusiveLock() && cstate.exclusiveLock(this.#id);
			if (this.deliverPendingCancel({ cancellable: !0 })) {
				cstate.exclusiveRelease(this.#id);
				this.cancel();
				return !1;
			}
			this.#$20 = !0;
			this.#indexImplicitThread();
			this.#beginGuestSyncCall();
			return !0;
		}
		async enter(opts) {
			if (opts?.isHost) return this.enterHost();
			if (this.#$20) throw Error(`task with ID [${this.#id}] should not be entered twice`);
			if (this.deliverPendingCancel({ cancellable: !0 })) {
				this.cancel();
				return !1;
			}
			let cstate = $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
			if (!this.#isAsyncEntry()) {
				this.#$20 = !0;
				this.#indexImplicitThread();
				this.#beginGuestSyncCall();
				return this.#$20;
			}
			let entered = !1;
			try {
				entered = await this.#enterImplicitThread(cstate);
				return entered;
			} finally {
				entered || this.endInitialInvocation();
			}
		}
		endInitialInvocation() {
			if (!this.#$36) return;
			this.#$36 = !1;
			$cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15).endEntry(this.#id);
		}
		endFirstSlice() {
			this.endInitialInvocation();
		}
		endInitialInvocationOnBlock() {
			let task = this;
			for (;;) {
				task.endInitialInvocation();
				let subtask = task.getParentSubtask();
				if (!subtask || subtask.isAsync) return;
				task = subtask.getParentTask();
			}
		}
		#isAsyncEntry() {
			return this.#$15 !== -1 && this.#$c && this.#$2a;
		}
		#mayEnter(cstate) {
			if (cstate.entrySlotBusy(this.#id) || cstate.hasBackpressure()) return !1;
			return !this.needsExclusiveLock() || !cstate.isExclusivelyLocked();
		}
		async #enterImplicitThread(cstate) {
			cstate.numWaitingToEnter() === 0 && cstate.entrySlotBusy(this.#id) && await cstate.waitForEntrySlot(this.#id);
			try {
				return await this.#enterImplicitThreadAfterSlotWait(cstate);
			} finally {
				cstate.passEntrySlot(this.#id);
			}
		}
		async #enterImplicitThreadAfterSlotWait(cstate) {
			if (this.isResolvedState() || this.isCancelled()) return !1;
			let keepGoing = !0;
			if (cstate.numWaitingToEnter() > 0 || !this.#mayEnter(cstate)) {
				cstate.passEntrySlot(this.#id);
				cstate.addWaitingToEnter();
				try {
					do
						keepGoing = await this.waitUntil({
							readyFn: () => this.#mayEnter(cstate),
							cancellable: !0
						});
					while (keepGoing && !this.isResolvedState() && !this.isCancelled() && !this.#mayEnter(cstate));
				} finally {
					cstate.removeWaitingToEnter();
				}
				if (this.isResolvedState() || this.isCancelled()) return !1;
				if (!keepGoing && this.#$85 === $cm$TASK_CANCEL_DELIVERED) {
					this.cancel();
					return !1;
				}
			}
			try {
				cstate.throwIfInterrupted();
			} catch (err) {
				this.setErrored(err);
				return !1;
			}
			if (!keepGoing) return !1;
			if (this.deliverPendingCancel({ cancellable: !0 })) {
				this.cancel();
				return !1;
			}
			this.needsExclusiveLock() && cstate.exclusiveLock(this.#id);
			cstate.beginEntry(this.#id);
			this.#$36 = !0;
			this.#$20 = !0;
			this.#indexImplicitThread();
			this.#beginGuestSyncCall();
			return this.#$20;
		}
		isRunningState() {
			return this.#$85 !== $cm$TASK_RESOLVED;
		}
		isResolvedState() {
			return this.#$85 === $cm$TASK_RESOLVED;
		}
		isResolved() {
			return this.#$85 === $cm$TASK_RESOLVED;
		}
		isExited() {
			return this.#$28;
		}
		hasEntered() {
			return this.#$20;
		}
		async waitUntil(opts) {
			let { readyFn, cancellable } = opts;
			return await this.suspendUntil({
				readyFn,
				cancellable
			});
		}
		async yieldUntil(opts) {
			let { readyFn, cancellable } = opts;
			return {
				code: await this.immediateSuspend({
					readyFn,
					cancellable
				}) ? this.#$16.events.NONE : this.#$16.events.TASK_CANCELLED,
				payload0: 0,
				payload1: 0
			};
		}
		async suspendUntil(opts) {
			let { cancellable, readyFn } = opts;
			if (this.deliverPendingCancel({ cancellable })) return !1;
			return await this.immediateSuspendUntil({
				readyFn,
				cancellable
			});
		}
		suspendUntilCallback(opts, onResume) {
			let { cancellable, readyFn } = opts;
			if (this.deliverPendingCancel({ cancellable })) {
				onResume(!1);
				return;
			}
			$cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15).suspendTask({
				task: this,
				cancellable: !!cancellable,
				readyFn: () => {
					if (cancellable && this.#$85 === $cm$TASK_CANCEL_PENDING) return !0;
					return readyFn();
				},
				onResume: (keepGoing) => {
					keepGoing && this.deliverPendingCancel({ cancellable }) && (keepGoing = !1);
					onResume(keepGoing);
				}
			});
		}
		async immediateSuspendUntil(opts) {
			let { cancellable, readyFn } = opts;
			if (readyFn() && this.#$16.determinism === "random" && $cm$coinFlip()) return !0;
			return await this.immediateSuspend({
				cancellable,
				readyFn
			});
		}
		async immediateSuspend(opts) {
			let cstate = $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
			let thread = this.#$20 ? cstate.threads.get($cm$readTaskRegister(this.#$16.registers, this.#$15).threadID) : this.defaultThread();
			if (!thread || thread.task() !== this) throw Error("invalid current thread for wait");
			return thread.suspend({
				...opts,
				releaseLock: !1
			});
		}
		deliverPendingCancel(opts) {
			let { cancellable } = opts;
			if (cancellable && this.#$85 === $cm$TASK_CANCEL_PENDING) {
				this.#$85 = $cm$TASK_CANCEL_DELIVERED;
				return !0;
			}
			return !1;
		}
		isCancelled() {
			return this.cancelled;
		}
		cancellationRequested() {
			return this.cancelRequested;
		}
		requestCancellation() {
			if (this.isResolvedState() || this.cancelRequested) return;
			this.cancelRequested = !0;
			if (this.#$85 === $cm$TASK_INITIAL) {
				this.#$85 = $cm$TASK_CANCEL_PENDING;
				if (!this.#$20) {
					this.deliverPendingCancel({ cancellable: !0 });
					this.cancel();
					let cstate = $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
					cstate.resumeTaskByID(this.#id);
					cstate.cancelExclusiveLockWaiter(this.#id);
					this.exit({ skipExclusiveLockCheck: !0 });
					return;
				}
			}
			$cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15).runTickLoop();
		}
		cancel(args) {
			if (this.taskState() !== $cm$TASK_CANCEL_DELIVERED) throw new this.#$16.RuntimeError("`task.cancel` called by task which has not been cancelled");
			this.validateResourceBorrowScope();
			this.cancelled = !0;
			this.onResolve(args?.error ?? null);
			this.#$85 = $cm$TASK_RESOLVED;
			this.#endSyncCall();
			this.#$20 || this.notifyProgress();
		}
		onResolve(taskValue) {
			let handlers = this.#$59 ?? $cm$NONE$1;
			this.#$59 = null;
			for (let f of handlers) try {
				f(taskValue);
			} catch (err) {
				throw err;
			}
			if (this.#$6d) {
				this.#$5b?.reject(taskValue);
				return;
			}
			let parentSubtaskPending = this.#$5b && !this.#$5b.isResolved();
			let taskReturned = !this.isCancelled();
			if (parentSubtaskPending && taskReturned) {
				let meta = this.#$5b.getCallMetadata();
				if (meta.returnFn && !meta.returnFnCalled) {
					let callerTask = this.#$5b.getParentTask();
					meta.returnFnResult = $cm$withCurrentTaskMeta(this.#$16.registers, {
						taskID: callerTask.id(),
						threadID: meta.callerThreadID,
						componentIdx: callerTask.componentIdx(),
						fn: () => meta.returnFn.apply(null, [taskValue, meta.resultPtr])
					});
					meta.returnFnCalled = !0;
				}
			}
			if (this.#$63 && taskReturned) try {
				$cm$withCurrentTaskMeta(this.#$16.registers, {
					taskID: this.#id,
					threadID: this.defaultThread().id(),
					componentIdx: this.#$15,
					fn: () => this.#$63(taskValue)
				});
			} catch (err) {
				err = $cm$postReturnTrap(this.#$16.postReturn, this.#$15, err);
				this.reject(err);
				throw err;
			}
			parentSubtaskPending && this.#$5b.onResolve(taskValue);
		}
		registerOnResolveHandler(f) {
			(this.#$59 ??= []).push(f);
		}
		isRejected() {
			return this.#$6d;
		}
		isErrored() {
			return this.#$26;
		}
		setErrored(err) {
			this.#$26 === null && (this.#$26 = err);
		}
		stop(err) {
			this.reject(err);
			this.#$12 = !0;
			this.#settleCompletionPromise();
		}
		reject(taskErr) {
			this.setErrored(taskErr);
			if (this.#$6d) return;
			if (this.isResolvedState()) {
				this.#$6d = !0;
				this.#$26 = taskErr;
				let parentTask = this.#$5b?.getParentTask();
				parentTask && parentTask.reject(taskErr);
				return;
			}
			this.#$6d = !0;
			this.cancelRequested = !0;
			this.#$85 = $cm$TASK_CANCEL_PENDING;
			this.deliverPendingCancel({ cancellable: !0 });
			this.cancel({ error: taskErr });
			this.#$28 && this.#$29 === void 0 && this.#settleCompletionPromise();
		}
		resolve(results) {
			if (this.#$85 === $cm$TASK_RESOLVED) {
				if (this.#$26 !== null) throw this.#$26;
				throw new this.#$16.RuntimeError("task has already resolved");
			}
			this.validateResourceBorrowScope();
			this.#$85 = $cm$TASK_RESOLVED;
			this.#endSyncCall();
			switch (results.length) {
				case 0:
					this.onResolve(void 0);
					break;
				case 1:
					this.onResolve(results[0]);
					break;
				default: throw Error("unexpected number of results");
			}
		}
		exit(args) {
			this.endInitialInvocation();
			this.#endSyncCall();
			if (this.#$28) throw Error("task has already exited");
			this.validateResourceBorrowScope();
			let state = this.#$15 === -1 ? null : $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
			if (!state && this.#$15 !== -1) throw Error("missing async state for component [" + this.#$15 + "]");
			if (state && !args?.skipExclusiveLockCheck && !this.#$4d && this.needsExclusiveLock() && !state.exclusivelyLockedBy(this.#id)) throw Error(`task [${this.#id}] exit: component [${this.#$15}] should have been exclusively locked by it`);
			state && state.exclusiveRelease(this.#id);
			this.notifyProgress();
			try {
				this.#$5b === null && (this.#$44 || this.#$46) && this.#settleCompletionPromise();
				this.#$73?.();
			} catch (err) {
				console.error("error during task exit handler", err);
				throw err;
			}
			this.#$28 = !0;
			this.removeThread(this.defaultThread());
			this.#$29 !== void 0 && $cm$clearCurrentThread(this.#$16.clearing, this.#$15, this.#id, { preserveTask: !0 });
		}
		needsExclusiveLock() {
			if (this.#$15 === -1) return !1;
			if (!this.#$c) return !1;
			if (!this.#$2a) return !1;
			return !this.#liftIsAsync() || this.hasCallback();
		}
		#liftIsAsync() {
			return this.#$a ?? this.#$44;
		}
		createSubtask(args) {
			let { componentIdx, childTask, callMetadata, fnName, isAsync, isManualAsync } = args;
			if (!$cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15)) throw Error(`invalid/missing async state for component idx [${componentIdx}]`);
			let { AsyncSubtask, Waitable } = this.#$16;
			if (!AsyncSubtask || !Waitable) throw TypeError("this task context does not support subtasks");
			let waitable = new Waitable({
				componentIdx: this.#$15,
				target: `subtask (internal ID [${this.#id}])`
			});
			let newSubtask = new AsyncSubtask({
				componentIdx,
				childTask,
				parentTask: this,
				callMetadata,
				isAsync,
				isManualAsync,
				fnName,
				waitable
			});
			(this.#$8a ??= []).push(newSubtask);
			newSubtask.setTarget(`subtask (internal ID [${newSubtask.id()}], waitable [${waitable.idx()}], component [${componentIdx}])`);
			return newSubtask;
		}
		getLatestSubtask() {
			return this.#$8a?.at(-1);
		}
		getSubtaskByWaitableRep(rep) {
			if (rep === void 0) throw TypeError("missing rep");
			return this.#$8a?.find((s) => s.waitableRep() === rep);
		}
		currentSubtask() {
			if (this.#$8a === null || this.#$8a.length === 0) return;
			return this.#$8a?.at(-1);
		}
		removeSubtask(subtask) {
			let subtasks = this.#$8a;
			if (subtasks === null || subtasks.length === 0) throw Error("cannot end current subtask: no current subtask");
			subtasks[subtasks.length - 1] === subtask ? subtasks.pop() : this.#$8a = subtasks.filter((t) => t !== subtask);
			return subtask;
		}
		cancellationPending() {
			return this.#$85 === $cm$TASK_CANCEL_PENDING;
		}
		enterHost() {
			if (this.#$20) throw Error(`task with ID [${this.#id}] should not be entered twice`);
			if (this.deliverPendingCancel({ cancellable: !0 })) {
				this.cancel();
				return !1;
			}
			$cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
			this.#$20 = !0;
			let parentTask = this.#$5b?.getParentTask();
			(parentTask?.taskState() === $cm$TASK_CANCEL_DELIVERED || parentTask && !parentTask.hasCallback()) && parentTask.notifyProgress();
			return this.#$20;
		}
		defaultThread() {
			return this.#$29;
		}
		removeThread(thread) {
			this.settleCompletion();
			let cstate = this.#$15 === -1 ? null : $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
			cstate && thread.hasIndex() && cstate.threads.remove(thread.id());
			if (this.#$91) {
				this.#$91[this.#$91.length - 1] === thread ? this.#$91.pop() : this.#$91 = this.#$91.filter((t) => t !== thread);
				this.#$29 = this.#$91[0];
			} else this.#$29 === thread && (this.#$29 = void 0);
			$cm$syncContextSlots(this.#$16.registers);
			cstate && this.#$29 === void 0 && !this.isResolvedState() && !this.isRejected() && cstate.noteUnresolvedExit(this);
			cstate?.checkSyncCallBlocked();
			this.#$28 && this.#$29 === void 0 && $cm$clearCurrentThread(this.#$16.clearing, this.#$15, this.#id);
		}
		addThread(thread, opts) {
			this.#$15 === -1 && thread.setId(++this.#$87.hostThreadID);
			this.#$91 ? this.#$91.push(thread) : this.#$29 && (this.#$91 = [this.#$29, thread]);
			this.#$29 ??= thread;
			this.#$15 !== -1 && !opts?.indexOnEntry && this.#insertThread(thread);
			return thread;
		}
		#insertThread(thread) {
			let cstate = $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
			thread.setId(cstate.threads.insert(thread));
			$cm$syncContextSlots(this.#$16.registers);
		}
		#indexImplicitThread() {
			let thread = this.defaultThread();
			if (this.#$15 === -1 || !thread || thread.hasIndex()) return;
			this.#insertThread(thread);
		}
		calleeIsAsync() {
			return this.#$a === !0;
		}
	};
}
let $cm$sharedAsyncTask;
function $cm$initializeAsyncTaskClass(context) {
	let AsyncTask = $cm$sharedAsyncTask ??= $cm$defineAsyncTask();
	let store = {
		id: 0n,
		hostThreadID: 0,
		scopeTasks: context.canCreateBorrowHandles === !1 ? void 0 : context.scopeTasks
	};
	class ContextAsyncTask extends AsyncTask {
		constructor(options) {
			super(context, store, options);
		}
	}
	return $cm$withConstructorStatics(ContextAsyncTask, {
		_ID: {
			get: () => store.id,
			set: (id) => {
				store.id = id;
			},
			enumerable: !0
		},
		State: {
			value: { ...AsyncTask.State },
			enumerable: !0
		},
		BlockResult: {
			value: { ...AsyncTask.BlockResult },
			enumerable: !0
		}
	});
}
const $cm$NONE = [];
function $cm$defineAsyncSubtask() {
	return class AsyncSubtask {
		#$16;
		static State = {
			STARTING: 0,
			STARTED: 1,
			RETURNED: 2,
			CANCELLED_BEFORE_STARTED: 3,
			CANCELLED_BEFORE_RETURNED: 4
		};
		#id;
		#$85 = 0;
		#$15;
		#$5c;
		#$f = null;
		#$d = !1;
		#$4a = null;
		#$98;
		#$8 = null;
		#$63 = null;
		#$58 = null;
		#$7 = {};
		#$74 = !1;
		#$59 = null;
		#$5a = null;
		#$79 = null;
		#$7a = !1;
		#$3f = null;
		fnName;
		target;
		isAsync;
		isManualAsync;
		cancelProgress = null;
		constructor(context, store, args) {
			this.#$16 = context;
			if (typeof args.componentIdx != "number") throw Error("invalid componentIdx for subtask creation");
			this.#$15 = args.componentIdx;
			this.#id = ++store.id;
			this.fnName = args.fnName;
			if (!args.parentTask) throw Error("missing parent task during subtask creation");
			this.#$5c = args.parentTask;
			args.childTask && (this.#$f = args.childTask);
			if (!args.waitable) throw Error("missing/invalid waitable");
			this.#$98 = args.waitable;
			args.callMetadata && (this.#$7 = args.callMetadata);
			this.#$4a = [];
			this.target = args.target;
			this.isAsync = args.isAsync;
			this.isManualAsync = args.isManualAsync;
		}
		id() {
			return this.#id;
		}
		parentTaskID() {
			return this.#$5c?.id();
		}
		childTaskID() {
			return this.#$f?.id();
		}
		state() {
			return this.#$85;
		}
		getWaitable() {
			return this.#$98;
		}
		waitable() {
			return this.#$98;
		}
		waitableRep() {
			return this.#$98.idx();
		}
		ensureHandle() {
			let existing = this.#$98.idx();
			if (existing != null) return existing;
			let idx = this.#getComponentState().handles.insert(this);
			this.#$98.setIdx(idx);
			this.#$98.setTarget(`waitable for subtask (waitable id [${idx}], subtask internal ID [${this.id()}])`);
			return idx;
		}
		join(set) {
			return this.#$98.join(set);
		}
		getPendingEvent() {
			return this.#$98.getPendingEvent();
		}
		hasPendingEvent() {
			return this.#$98.hasPendingEvent();
		}
		setPendingEvent(fn) {
			return this.#$98.setPendingEvent(fn);
		}
		setTarget(tgt) {
			this.target = tgt;
		}
		getResult() {
			if (!this.#$7a) throw Error("subtask result has not been set");
			return this.#$79;
		}
		setResult(v) {
			if (this.#$7a) throw Error("subtask result has already been set");
			this.#$79 = v;
			this.#$7a = !0;
		}
		componentIdx() {
			return this.#$15;
		}
		setChildTask(t) {
			if (!t) throw Error("cannot set missing/invalid child task on subtask");
			if (this.#$f) throw Error("child task is already set on subtask");
			if (this.#$5c === t) throw Error("parent cannot be child");
			this.#$f = t;
		}
		getChildTask() {
			return this.#$f;
		}
		getParentTask() {
			return this.#$5c;
		}
		setCallbackFn(f, _name) {
			if (!f) return;
			if (this.#$8) throw Error("callback fn can only be set once");
			this.#$8 = f;
		}
		getCallbackFnName() {
			return this.#$8?.name;
		}
		setPostReturnFn(f) {
			if (!f) return;
			if (this.#$63) throw Error("postReturn fn can only be set once");
			this.#$63 = f;
		}
		setOnProgressFn(f) {
			if (this.#$58) throw Error("on progress fn can only be set once");
			this.#$58 = f;
		}
		isNotStarted() {
			return this.#$85 == 0;
		}
		cancellationRequested() {
			return this.#$d;
		}
		requestCancellation() {
			if (this.#$d) throw Error("cancellation has already been requested for this subtask");
			this.#$d = !0;
			if (this.#$74) return;
			if (this.#$f) {
				this.#$f.requestCancellation();
				return;
			}
			this.onResolve(null);
			this.#disposeHostPendingResult();
		}
		setHostPendingResult(v) {
			if (!$cm$isPromiseLike(v)) return;
			this.#$3f = v;
			this.#$74 && this.#$85 !== 2 && this.#disposeHostPendingResult();
		}
		#disposeHostPendingResult() {
			let pending = this.#$3f;
			if (!pending) return;
			this.#$3f = null;
			$cm$disposeHostValue(this.#$16.disposeSymbol, pending);
		}
		registerOnStartHandler(f) {
			(this.#$5a ??= []).push(f);
		}
		onStart(args) {
			this.#$58?.();
			this.#$5c.notifyProgress();
			this.#$85 = 1;
			let result;
			this.#$7.startFn && (result = this.#$7.startFn.apply(null, args?.startFnParams ?? []));
			return result;
		}
		registerOnResolveHandler(f) {
			(this.#$59 ??= []).push(f);
		}
		reject(subtaskErr) {
			if (this.#$74) return;
			this.#$58?.();
			if (this.#$85 >= 2) throw Error("cannot reject a completed subtask");
			this.#$85 = this.#$85 === 0 ? 3 : 4;
			this.#$74 = !0;
			this.#$3f = null;
			this.#$5c.removeSubtask(this);
			this.#$5c.reject(subtaskErr);
		}
		onResolve(subtaskValue) {
			if (this.#$74) throw Error("subtask has already been resolved");
			this.#$58?.();
			if (subtaskValue === null && this.#$d) {
				if (this.#$85 >= 2) throw Error("resolved subtask must have been started before cancellation");
				this.#$85 = this.#$85 === 0 ? 3 : 4;
			} else {
				if (this.#$85 !== 1) throw Error("resolved subtask must have been started before completion");
				this.#$85 = 2;
				this.#$3f = null;
			}
			this.setResult(subtaskValue);
			for (let f of this.#$59 ?? $cm$NONE) try {
				f(subtaskValue);
			} catch (err) {
				console.error("error during subtask resolve handler", err);
				throw err;
			}
			let callMetadata = this.getCallMetadata();
			let memory = callMetadata.memory ?? this.#$5c?.getReturnMemory() ?? $cm$lookupMemories(this.#$16.memories, { componentIdx: this.#$5c.componentIdx() })[0]?.memory;
			if (this.#$85 === 2 && callMetadata && !callMetadata.returnFn && (this.isAsync || callMetadata.funcTypeIsAsync) && callMetadata.resultPtr && memory) {
				let { resultPtr, realloc } = callMetadata;
				let lowers = callMetadata.lowers;
				lowers && lowers.length > 0 && lowers[0]({
					componentIdx: this.#$15,
					memory,
					realloc,
					vals: [subtaskValue],
					storagePtr: resultPtr,
					stringEncoding: callMetadata.stringEncoding
				});
			}
			this.#$74 = !0;
			this.#$5c.removeSubtask(this);
			if (!this.isAsync) {
				this.deliverResolve();
				let rep = this.waitableRep();
				if (rep) try {
					if (this.#getComponentState().handles.remove(rep) !== this) throw Error("unexpectedly received non-self Subtask from handle removal");
					this.drop();
				} catch {}
			}
		}
		getStateNumber() {
			return this.#$85;
		}
		isReturned() {
			return this.#$85 === 2;
		}
		getCallMetadata() {
			return this.#$7;
		}
		isResolved() {
			return this.#$85 >= 2;
		}
		addLender(handle) {
			if (!handle || typeof handle.lends != "number") throw Error("missing/invalid lender handle [" + handle + "]");
			if (this.#$4a === null || this.isResolved()) throw Error("subtask has no lendors or has already been resolved");
			handle.lends++;
			this.#$4a.push(handle);
		}
		deliverResolve() {
			if (this.resolveDelivered() || !this.isResolved()) throw Error("subtask cannot deliver resolution twice, and the subtask must be resolved");
			for (let lender of this.#$4a) lender.lends--;
			this.#$4a = null;
		}
		resolveDelivered() {
			if (this.#$4a === null && !this.isResolved()) throw Error("invalid subtask state, lenders missing and subtask has not been resolved");
			return this.#$4a === null;
		}
		drop() {
			if (!this.#$98) throw Error("missing/invalid inner waitable");
			if (!this.resolveDelivered()) throw new this.#$16.RuntimeError("cannot drop a subtask which has not yet resolved");
			this.#$98 && this.#$98.drop();
		}
		#getComponentState() {
			let state = $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
			if (!state) throw Error("invalid/missing async state for component [" + this.#$15 + "]");
			return state;
		}
		getWaitableHandleIdx() {
			if (!this.#$98) throw Error("missing/invalid waitable");
			return this.waitableRep();
		}
	};
}
let $cm$sharedAsyncSubtask;
function $cm$initializeAsyncSubtaskClass(context) {
	let AsyncSubtask = $cm$sharedAsyncSubtask ??= $cm$defineAsyncSubtask();
	let store = { id: 0n };
	class ContextAsyncSubtask extends AsyncSubtask {
		constructor(options) {
			super(context, store, options);
		}
	}
	return $cm$withConstructorStatics(ContextAsyncSubtask, {
		_ID: {
			get: () => store.id,
			set: (id) => {
				store.id = id;
			},
			enumerable: !0
		},
		State: {
			value: { ...AsyncSubtask.State },
			enumerable: !0
		}
	});
}
function $cm$createImplicitImportTask(context, componentIdx, isAsync, isManualAsync) {
	let created = $cm$createNewCurrentImplicitThread(context.creation, {
		componentIdx,
		isAsync,
		isManualAsync,
		callingWasmExport: !1
	});
	let { task, taskID, threadID } = created;
	task.registerOnResolveHandler(() => {
		$cm$clearCurrentTaskMeta(context.registers, {
			taskID,
			threadID,
			componentIdx: task.componentIdx()
		});
	});
	$cm$setCurrentTaskMeta(context.registers, {
		componentIdx,
		taskID,
		threadID
	});
	return created;
}
function $cm$callWithSyncTask(task, importFn, params) {
	task.enterSync();
	try {
		let result = importFn(...params);
		task.resolve([result]);
		return result;
	} catch (error) {
		task.reject(error);
		throw error;
	} finally {
		task.exit();
	}
}
function $cm$lowerSyncImport(context, componentIdx, importFn, ...params) {
	$cm$checkMayLeave(context.mayLeave, componentIdx);
	let { task, taskID, threadID } = $cm$createNewCurrentImplicitThread(context.creation, {
		componentIdx,
		isAsync: !1,
		callingWasmExport: !1
	});
	return $cm$withCurrentTaskMeta(context.registers, {
		componentIdx,
		taskID,
		threadID,
		fn: () => $cm$callWithSyncTask(task, importFn, params)
	});
}
function $cm$lowerImportBackwardsCompat(_context, args, ...params) {
	let { componentIdx, isAsync, isManualAsync, resultLowerFns, hasResultPointer, funcTypeIsAsync, memoryIdx, getMemoryFn, getReallocFn, importFn, stringEncoding } = args;
	$cm$checkMayLeave(_context.mayLeave, componentIdx);
	if (args.directSync) {
		let current = $cm$readTaskRegister(_context.registers);
		let owner = _context.tasks.get(componentIdx)?.at(-1);
		let activeComponent = current ? current.componentIdx : _context.creation.componentIdxs.at(-1);
		let activeID = current ? current.taskID : _context.creation.taskIds.at(-1);
		if (owner && activeComponent === componentIdx && owner.id === activeID) return importFn(...params);
		return $cm$lowerSyncImport(_context, componentIdx, importFn, ...params);
	}
	let meta = $cm$readTaskRegister(_context.registers, componentIdx);
	let taskMeta = meta && $cm$getCurrentTask(_context, componentIdx, meta.taskID);
	let createdTask;
	if (!taskMeta) {
		if (funcTypeIsAsync || isAsync && !isManualAsync) throw Error("p3 async wasm exports cannot use backwards compat auto-task init");
		let created = $cm$createImplicitImportTask(_context, componentIdx, isAsync, isManualAsync);
		createdTask = created.task;
		taskMeta = $cm$getCurrentTask(_context, componentIdx, created.taskID);
	}
	if (!taskMeta) throw Error("invalid/missing async task meta");
	let task = taskMeta.task;
	if (!task) throw Error("invalid/missing async task");
	$cm$getOrCreateAsyncState(_context.lookup, componentIdx);
	if (!task.mayBlock() && funcTypeIsAsync && !isAsync) throw Error("non async exports cannot synchronously call async functions");
	let memory = getMemoryFn();
	let resultPtr = hasResultPointer ? params[params.length - 1] >>> 0 : void 0;
	let subtask = task.createSubtask({
		componentIdx,
		parentTask: task,
		fnName: importFn.fnName,
		isAsync,
		isManualAsync,
		callMetadata: {
			memoryIdx,
			memory,
			realloc: getReallocFn?.(),
			getReallocFn,
			resultPtr,
			lowers: resultLowerFns,
			funcTypeIsAsync,
			stringEncoding
		}
	});
	task.setReturnMemoryIdx(memoryIdx);
	task.setReturnMemory(getMemoryFn());
	subtask.onStart();
	if (!isManualAsync && !isAsync && !funcTypeIsAsync) {
		createdTask && createdTask.enterSync();
		importFn(...params);
		if (!funcTypeIsAsync && !subtask.isReturned()) throw Error("post-execution subtasks must either be async or returned");
		let syncRes = subtask.getResult();
		if (createdTask) {
			createdTask.resolve([syncRes]);
			createdTask.exit();
		}
		return syncRes;
	}
	if (!isManualAsync && !isAsync && funcTypeIsAsync) {
		let { promise, resolve, reject } = $cm$promiseWithResolvers();
		queueMicrotask(async () => {
			try {
				await importFn(...params);
				subtask.isResolved() || await task.suspendUntil({ readyFn: () => subtask.isResolved() });
				resolve(subtask.getResult());
			} catch (err) {
				reject(err);
			}
		});
		return promise;
	}
	let subtaskState = subtask.getStateNumber();
	if (subtaskState < 0 || subtaskState >= 16) throw Error("invalid subtask state, out of valid range");
	subtask.setOnProgressFn(() => {
		subtask.setPendingEvent(() => {
			subtask.isResolved() && subtask.deliverResolve();
			return {
				code: _context.events.SUBTASK,
				payload0: subtask.waitableRep(),
				payload1: subtask.getStateNumber()
			};
		});
	});
	if (!isAsync && !funcTypeIsAsync && isManualAsync) {
		createdTask && createdTask.enterSync();
		try {
			let result = importFn(...params);
			let isPromise = $cm$isPromiseLike(result);
			createdTask && createdTask.resolve([isPromise ? void 0 : result]);
			if (!isPromise) return subtask.getResult();
			return Promise.resolve(result).then(() => subtask.getResult());
		} catch (error) {
			createdTask && createdTask.reject(error);
			throw error;
		} finally {
			createdTask && createdTask.exit();
		}
	}
	queueMicrotask(async () => {
		try {
			createdTask && await createdTask.enter();
			let asyncRes = await importFn(...params);
			createdTask && createdTask.resolve([asyncRes]);
		} catch (err) {
			task.setErrored(err);
			task.reject(err);
		}
	});
	return Number(subtask.ensureHandle()) << 4 | subtaskState;
}
const $cm$THREAD_NOT_STARTED = "not-started";
const $cm$THREAD_RUNNING = "running";
const $cm$THREAD_COMPLETED = "completed";
function $cm$defineAsyncThread() {
	return class AsyncThread {
		#$16;
		static State = {
			NOT_STARTED: $cm$THREAD_NOT_STARTED,
			RUNNING: $cm$THREAD_RUNNING,
			COMPLETED: $cm$THREAD_COMPLETED
		};
		#id = null;
		#$15;
		#$8f;
		#$85;
		#$84 = null;
		#$43;
		#$2 = null;
		storage = [0, 0];
		constructor(context, opts) {
			this.#$16 = context;
			if (opts?.componentIdx === void 0) throw TypeError("missing component id during thread creation");
			this.#$15 = opts.componentIdx;
			if (!opts?.task) throw TypeError("missing task during thread creation");
			this.#$8f = opts.task;
			if (opts.startFn) {
				this.#$84 = opts.startFn;
				this.#$85 = $cm$THREAD_NOT_STARTED;
			} else this.#$85 = $cm$THREAD_RUNNING;
			this.#$43 = !opts.startFn;
		}
		isImplicit() {
			return this.#$43;
		}
		id() {
			return this.#id;
		}
		awaitedCallee() {
			return this.#$2;
		}
		setAwaitedCallee(task) {
			this.#$2 = task;
		}
		hasIndex() {
			return this.#id !== null;
		}
		setId(id) {
			if (this.#id !== null) throw Error("thread id can only be assigned once");
			this.#id = id;
		}
		componentIdx() {
			return this.#$15;
		}
		task() {
			return this.#$8f;
		}
		taskID() {
			return this.#$8f.id();
		}
		state() {
			return this.#$85;
		}
		isCancelled() {
			return this.#$8f.isCancelled();
		}
		isRejected() {
			return this.#$8f.isRejected();
		}
		notifyProgress() {
			return this.#$8f.notifyProgress();
		}
		entryFnName() {
			return this.#$8f.entryFnName();
		}
		getParentSubtask() {
			return this.#$8f.getParentSubtask();
		}
		async suspend(opts) {
			let cstate = $cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15);
			let task = this.#$8f;
			task.endInitialInvocationOnBlock();
			task.settleCompletion();
			let { cancellable, readyFn, releaseLock = !1 } = opts;
			if (task.deliverPendingCancel({ cancellable })) return !1;
			let reacquireLock = releaseLock && task.needsExclusiveLock() && cstate.exclusivelyLockedBy(task.id());
			reacquireLock && cstate.exclusiveRelease(task.id());
			try {
				let keepGoing = await cstate.suspendThread({
					...opts,
					cancellable: !!cancellable,
					thread: this,
					readyFn: () => cancellable && task.cancellationPending() || readyFn()
				});
				cstate.throwIfInterrupted();
				if (keepGoing && task.deliverPendingCancel({ cancellable })) return !1;
				return !!keepGoing;
			} finally {
				reacquireLock && !cstate.exclusivelyLockedBy(task.id()) && await cstate.acquireExclusiveLock(task.id());
			}
		}
		start() {
			if (this.#$85 !== $cm$THREAD_NOT_STARTED) throw Error(`cannot start thread [${this.#id}] in state [${this.#$85}]`);
			this.#$85 = $cm$THREAD_RUNNING;
			let startFn = this.#$84;
			this.#$84 = null;
			$cm$withCurrentTaskMetaAsync(this.#$16.registers, {
				threadID: this.#id,
				taskID: this.#$8f.id(),
				componentIdx: this.#$15,
				fn: async () => {
					$cm$getOrCreateAsyncState(this.#$16.lookup, this.#$15).throwIfInterrupted();
					return startFn();
				}
			}).then(() => {
				this.#$85 = $cm$THREAD_COMPLETED;
				this.#$8f.removeThread(this);
			}).catch((err) => {
				err = $cm$recordTrap(this.#$16.traps, this.#$15, err);
				this.#$85 = $cm$THREAD_COMPLETED;
				this.#$8f.setErrored(err);
				this.#$8f.reject(err);
				this.#$8f.removeThread(this);
			});
		}
	};
}
let $cm$sharedAsyncThread;
function $cm$initializeAsyncThreadClass(context) {
	let AsyncThread = $cm$sharedAsyncThread ??= $cm$defineAsyncThread();
	class ContextAsyncThread extends AsyncThread {
		constructor(options) {
			super(context, options);
		}
	}
	return $cm$withConstructorStatics(ContextAsyncThread, { State: {
		value: { ...AsyncThread.State },
		enumerable: !0
	} });
}
function $cm$memoryView(context) {
	let buffer = context.memory.buffer;
	let view = context.memoryView;
	(view === void 0 || view.buffer !== buffer) && (context.memoryView = view = new DataView(buffer));
	return view;
}
const $cm$initializeStreams = (RepTable) => new RepTable({ target: "global stream map" });
const $cm$initializeFutures = (RepTable) => new RepTable({ target: "global future map" });
const $cm$decodeUtf8 = (RuntimeError, decoder, input, shortAscii = !1) => {
	ascii: if (shortAscii && input instanceof Uint8Array && input.length > 0 && input.length <= 32) {
		let length = input.length;
		if (length === 2) {
			let a = input[0], b = input[1];
			if ((a | b) >= 128) break ascii;
			return String.fromCharCode(a, b);
		}
		let text = "";
		let i = 0;
		for (; i + 4 <= length; i += 4) {
			let a = input[i], b = input[i + 1], c = input[i + 2], d = input[i + 3];
			if ((a | b | c | d) >= 128) break ascii;
			text += String.fromCharCode(a, b, c, d);
		}
		for (; i < length; i++) {
			let byte = input[i];
			if (byte >= 128) break ascii;
			text += String.fromCharCode(byte);
		}
		return text;
	}
	try {
		return decoder.decode(input);
	} catch (error) {
		if (!(error instanceof TypeError)) throw error;
		let bytes;
		try {
			bytes = ArrayBuffer.isView(input) ? new Uint8Array(input.buffer, input.byteOffset, input.byteLength) : new Uint8Array(input);
		} catch {
			throw error;
		}
		for (let i = 0; i < bytes.length; i++) {
			let lead = bytes[i];
			if (lead < 128) continue;
			let count = lead >= 194 && lead <= 223 ? 1 : lead >= 224 && lead <= 239 ? 2 : lead >= 240 && lead <= 244 ? 3 : -1;
			if (count < 0) throw new RuntimeError("invalid utf-8");
			for (let j = 1; j <= count; j++) {
				if (i + j >= bytes.length) throw new RuntimeError("incomplete utf-8 byte sequence");
				let byte = bytes[i + j];
				if (byte < 128 || byte > 191 || j === 1 && (lead === 224 && byte < 160 || lead === 237 && byte > 159 || lead === 240 && byte < 144 || lead === 244 && byte > 143)) throw new RuntimeError("invalid utf-8");
			}
			i += count;
		}
		throw error;
	}
};
const $cm$initializeLiftVariant = () => ({ scratch: new DataView(new ArrayBuffer(8)) });
let $cm$registeredU8;
function $cm$liftFlatU8(ctx) {
	$cm$registeredU8 ||= $cm$registerScalarLift($cm$liftFlatU8, $cm$liftFlatU8Direct, $cm$liftFlatU8Memory);
	if (ctx.useDirectParams) {
		if (ctx.params.length === 0) throw Error("expected at least a single i32 argument");
		let value = ctx.params[0] & 255;
		ctx.params = ctx.params.slice(1);
		return [value, ctx];
	}
	return [$cm$liftFlatU8Memory(ctx), ctx];
}
function $cm$liftFlatU8Value(ctx) {
	return ctx.useDirectParams ? $cm$liftFlatU8Direct(ctx) : $cm$liftFlatU8Memory(ctx);
}
function $cm$liftFlatU8Direct(ctx) {
	return $cm$takeParam(ctx, "expected at least a single i32 argument") & 255;
}
function $cm$liftFlatU8Memory(ctx) {
	let val;
	if (ctx.storageLen !== void 0 && ctx.storageLen < 1) throw Error(`insufficient storage ([${ctx.storageLen}] bytes) for lift (u8 requires 1 byte)`);
	val = $cm$memoryView(ctx).getUint8(ctx.storagePtr);
	ctx.storagePtr += 1;
	ctx.storageLen !== void 0 && --ctx.storageLen;
	return val;
}
function $cm$liftFlatU16Value(ctx) {
	return ctx.useDirectParams ? $cm$liftFlatU16Direct(ctx) : $cm$liftFlatU16Memory(ctx);
}
function $cm$liftFlatU16Direct(ctx) {
	return $cm$takeParam(ctx, "expected at least a single i32 argument") & 65535;
}
function $cm$liftFlatU16Memory(ctx) {
	let val;
	if (ctx.storageLen !== void 0 && ctx.storageLen < 2) throw Error(`insufficient storage ([${ctx.storageLen}] bytes) for lift (u16 requires 2 bytes)`);
	val = $cm$memoryView(ctx).getUint16(ctx.storagePtr, !0);
	ctx.storagePtr += 2;
	ctx.storageLen !== void 0 && (ctx.storageLen -= 2);
	let rem = ctx.storagePtr % 2;
	rem !== 0 && (ctx.storagePtr += 2 - rem);
	return val;
}
let $cm$registeredS32;
function $cm$liftFlatS32(ctx) {
	$cm$registeredS32 ||= $cm$registerScalarLift($cm$liftFlatS32, $cm$liftFlatS32Direct, $cm$liftFlatS32Memory);
	if (ctx.useDirectParams) {
		if (ctx.params.length === 0) throw Error("expected at least a single i32 argument");
		let value = ctx.params[0];
		ctx.params = ctx.params.slice(1);
		return [value, ctx];
	}
	return [$cm$liftFlatS32Memory(ctx), ctx];
}
function $cm$liftFlatS32Direct(ctx) {
	return $cm$takeParam(ctx, "expected at least a single i32 argument");
}
function $cm$liftFlatS32Memory(ctx) {
	let val;
	if (ctx.storageLen !== void 0 && ctx.storageLen < 4) throw Error(`insufficient storage ([${ctx.storageLen}] bytes) for lift (s32 requires 4 bytes)`);
	val = $cm$memoryView(ctx).getInt32(ctx.storagePtr, !0);
	ctx.storagePtr += 4;
	ctx.storageLen !== void 0 && (ctx.storageLen -= 4);
	return val;
}
let $cm$registeredU32;
function $cm$liftFlatU32(ctx) {
	$cm$registeredU32 ||= $cm$registerScalarLift($cm$liftFlatU32, $cm$liftFlatU32Direct, $cm$liftFlatU32Memory);
	return [ctx.useDirectParams ? $cm$liftFlatU32Direct(ctx) : $cm$liftFlatU32Memory(ctx), ctx];
}
function $cm$liftFlatU32Value(ctx) {
	return ctx.useDirectParams ? $cm$liftFlatU32Direct(ctx) : $cm$liftFlatU32Memory(ctx);
}
function $cm$liftFlatU32Direct(ctx) {
	let val;
	if ($cm$remainingParams(ctx) === 0) throw Error("expected at least a single i34 argument");
	val = $cm$readParam(ctx, 0) >>> 0;
	$cm$consumeParams(ctx, 1);
	return val;
}
function $cm$liftFlatU32Memory(ctx) {
	let val;
	if (ctx.storageLen !== void 0 && ctx.storageLen < 4) throw Error(`insufficient storage ([${ctx.storageLen}] bytes) for lift (u32 requires 4 bytes)`);
	val = $cm$memoryView(ctx).getUint32(ctx.storagePtr, !0);
	ctx.storagePtr += 4;
	ctx.storageLen !== void 0 && (ctx.storageLen -= 4);
	return val;
}
let $cm$registeredU64;
function $cm$liftFlatU64(ctx) {
	$cm$registeredU64 ||= $cm$registerScalarLift($cm$liftFlatU64, $cm$liftFlatU64Direct, $cm$liftFlatU64Memory);
	return [ctx.useDirectParams ? $cm$liftFlatU64Direct(ctx) : $cm$liftFlatU64Memory(ctx), ctx];
}
function $cm$liftFlatU64Direct(ctx) {
	let val;
	if ($cm$remainingParams(ctx) === 0) throw Error("expected at least one single i64 argument");
	if (typeof $cm$readParam(ctx, 0) != "bigint") throw Error("expected bigint");
	val = BigInt.asUintN(64, $cm$readParam(ctx, 0));
	$cm$consumeParams(ctx, 1);
	return val;
}
function $cm$liftFlatU64Memory(ctx) {
	let val;
	if (ctx.storageLen !== void 0 && ctx.storageLen < 8) throw Error(`insufficient storage ([${ctx.storageLen}] bytes) for lift (u64 requires 8 bytes)`);
	val = $cm$memoryView(ctx).getBigUint64(ctx.storagePtr, !0);
	ctx.storagePtr += 8;
	ctx.storageLen !== void 0 && (ctx.storageLen -= 8);
	return val;
}
let $cm$registeredFloat32;
function $cm$liftFlatFloat32(ctx) {
	$cm$registeredFloat32 ||= $cm$registerScalarLift($cm$liftFlatFloat32, $cm$liftFlatFloat32Direct, $cm$liftFlatFloat32Memory);
	return [ctx.useDirectParams ? $cm$liftFlatFloat32Direct(ctx) : $cm$liftFlatFloat32Memory(ctx), ctx];
}
function $cm$liftFlatFloat32Direct(ctx) {
	let val;
	if ($cm$remainingParams(ctx) === 0) throw Error("expected at least one single f32 argument");
	val = $cm$readParam(ctx, 0);
	$cm$consumeParams(ctx, 1);
	return val;
}
function $cm$liftFlatFloat32Memory(ctx) {
	let val;
	if (ctx.storageLen !== void 0 && ctx.storageLen < 4) throw Error(`insufficient storage ([${ctx.storageLen}] bytes) for lift (f32 requires 4 bytes)`);
	val = $cm$memoryView(ctx).getFloat32(ctx.storagePtr, !0);
	ctx.storagePtr += 4;
	ctx.storageLen !== void 0 && (ctx.storageLen -= 4);
	return val;
}
function $cm$liftFlatStringAny(_context, ctx) {
	switch (ctx.stringEncoding) {
		case "utf8": return $cm$liftFlatStringUTF8(_context, ctx);
		case "utf16": return $cm$liftFlatStringUTF16(_context, ctx);
		case "compact-utf16": {
			let [ptr, ptrCtx] = $cm$liftFlatU32(ctx);
			let [len, newCtx] = $cm$liftFlatU32(ptrCtx);
			return [$cm$compactUtf16Decode(_context.utf16, ctx.memory, ptr, len), newCtx];
		}
		default: throw Error(`missing/unrecognized/unsupported string encoding [${ctx.stringEncoding}]`);
	}
}
function $cm$requireStringInMemory(RuntimeError, memory, offset, codeUnits, unitSize) {
	if (offset % unitSize !== 0) throw new RuntimeError("wasm trap: unaligned pointer");
	let byteLength = memory.buffer.byteLength;
	if (offset > byteLength || codeUnits < 0 || codeUnits > Math.floor((byteLength - offset) / unitSize)) throw new RuntimeError("string pointer/length out of bounds of memory");
}
function $cm$liftFlatStringUTF8(_context, ctx) {
	let val;
	if (ctx.useDirectParams) {
		if ($cm$remainingParams(ctx) < 2) throw Error("expected at least two u32 arguments");
		let offset = $cm$readParam(ctx, 0);
		typeof offset == "bigint" ? offset = Number(offset) : offset >>>= 0;
		if (!Number.isSafeInteger(offset)) throw Error("invalid offset");
		let len = $cm$readParam(ctx, 1);
		if (!Number.isSafeInteger(len)) throw Error("invalid len");
		$cm$requireStringInMemory(_context.RuntimeError, ctx.memory, offset, len, 1);
		val = $cm$decodeUtf8(_context.RuntimeError, _context.utf8, new DataView(ctx.memory.buffer, offset, len));
		$cm$consumeParams(ctx, 2);
		return [val, ctx];
	}
	let rem = ctx.storagePtr % 4;
	rem !== 0 && (ctx.storagePtr += 4 - rem);
	let dv = $cm$memoryView(ctx);
	let start = dv.getUint32(ctx.storagePtr, !0);
	let codeUnits = dv.getUint32(ctx.storagePtr + 4, !0);
	$cm$requireStringInMemory(_context.RuntimeError, ctx.memory, start, codeUnits, 1);
	val = $cm$decodeUtf8(_context.RuntimeError, _context.utf8, new Uint8Array(ctx.memory.buffer, start, codeUnits));
	ctx.storagePtr += 8;
	ctx.storageLen !== void 0 && (ctx.storageLen -= 8);
	return [val, ctx];
}
function $cm$liftFlatStringUTF16(_context, ctx) {
	let val;
	if (ctx.useDirectParams) {
		if ($cm$remainingParams(ctx) < 2) throw Error("expected at least two u32 arguments");
		let offset = $cm$readParam(ctx, 0);
		typeof offset == "bigint" ? offset = Number(offset) : offset >>>= 0;
		if (!Number.isSafeInteger(offset)) throw Error("invalid offset");
		let len = $cm$readParam(ctx, 1);
		if (!Number.isSafeInteger(len)) throw Error("invalid len");
		$cm$requireStringInMemory(_context.RuntimeError, ctx.memory, offset, len, 2);
		val = _context.utf16.decode(new DataView(ctx.memory.buffer, offset, len * 2));
		$cm$consumeParams(ctx, 2);
		return [val, ctx];
	}
	let rem = ctx.storagePtr % 4;
	rem !== 0 && (ctx.storagePtr += 4 - rem);
	let dv = $cm$memoryView(ctx);
	let start = dv.getUint32(ctx.storagePtr, !0);
	let codeUnits = dv.getUint32(ctx.storagePtr + 4, !0);
	$cm$requireStringInMemory(_context.RuntimeError, ctx.memory, start, codeUnits, 2);
	val = _context.utf16.decode(new DataView(ctx.memory.buffer, start, codeUnits * 2));
	ctx.storagePtr += 8;
	ctx.storageLen !== void 0 && (ctx.storageLen -= 8);
	return [val, ctx];
}
function $cm$liftFlatVariant(_context, meta) {
	let { caseMetas, variantSize32, variantAlign32, variantPayloadOffset32, variantFlatCount, variantPayloadFlatTypes, isEnum } = meta;
	return function liftFlatVariantInner(ctx) {
		let origUseParams = ctx.useDirectParams;
		let caseIdx;
		let originalPtr = ctx.storagePtr;
		let numCases = caseMetas.length;
		if (caseMetas.length < 256) caseIdx = $cm$liftFlatU8Value(ctx);
		else if (numCases >= 256 && numCases < 65536) caseIdx = $cm$liftFlatU16Value(ctx);
		else if (numCases >= 65536 && numCases < 4294967296) caseIdx = $cm$liftFlatU32Value(ctx);
		else throw Error(`unsupported number of variant cases [${numCases}]`);
		let [tag, liftFn, , , caseFlatCount, caseFlatTypes] = caseMetas[caseIdx];
		if (variantPayloadOffset32 === void 0) throw Error("unexpectedly missing payload offset");
		originalPtr !== void 0 && (ctx.storagePtr = originalPtr + variantPayloadOffset32);
		let val;
		if (liftFn === null) {
			val = { tag };
			originalPtr !== void 0 && (ctx.storagePtr = originalPtr + variantSize32);
		} else {
			if (ctx.useDirectParams) {
				if (!variantPayloadFlatTypes || !caseFlatTypes) throw Error("missing variant flat type metadata during direct-param lift");
				let scratch = _context.scratch;
				for (let i = 0; i < caseFlatTypes.length; i++) {
					let have = variantPayloadFlatTypes[i];
					let want = caseFlatTypes[i];
					if (have === want) continue;
					let val = $cm$readParam(ctx, i);
					if (have === "i64" && want === "i32") ctx.params[i] = Number(BigInt.asIntN(32, val));
					else if (have === "i64" && want === "f32") {
						scratch.setInt32(0, Number(BigInt.asIntN(32, val)), !0);
						ctx.params[i] = scratch.getFloat32(0, !0);
					} else if (have === "i64" && want === "f64") {
						scratch.setBigInt64(0, val, !0);
						ctx.params[i] = scratch.getFloat64(0, !0);
					} else if (have === "i32" && want === "f32") {
						scratch.setInt32(0, val, !0);
						ctx.params[i] = scratch.getFloat32(0, !0);
					} else throw Error(`invalid variant payload coercion [${have}] -> [${want}]`);
				}
			}
			let [newVal, newCtx] = liftFn(ctx);
			val = {
				tag,
				val: newVal
			};
			ctx = newCtx;
		}
		if (origUseParams) {
			if (variantFlatCount == null) throw Error("cannot lift variant with unknown flat count");
			if (caseFlatCount == null) throw Error("cannot lift case with unknown flat count");
			let remainingPayloadParams = variantFlatCount - caseFlatCount - +!isEnum;
			if (remainingPayloadParams < 0) throw Error("invalid variant flat count metadata");
			if ($cm$remainingParams(ctx) < remainingPayloadParams) throw Error(`expected at least [${remainingPayloadParams}] remaining variant payload params, but got [${$cm$remainingParams(ctx)}]`);
			$cm$consumeParams(ctx, remainingPayloadParams);
		}
		if (ctx.storagePtr !== void 0) {
			let rem = ctx.storagePtr % variantAlign32;
			rem !== 0 && (ctx.storagePtr += variantAlign32 - rem);
		}
		return [val, ctx];
	};
}
function $cm$liftFlatList(_context, meta) {
	let { elemLiftFn, elemSize32, elemAlign32, knownLen, typedArray } = meta;
	let listValue = typedArray === void 0 ? (values) => values : (values) => new typedArray(values);
	let readValuesAndReset = (ctx, originalPtr, originalLen, dataPtr, len) => {
		if (dataPtr < 0 || len < 0 || elemSize32 !== 0 && len > Math.floor(((1 << 28) - 1) / elemSize32) || dataPtr > ctx.memory.buffer.byteLength || elemSize32 !== 0 && len > Math.floor((ctx.memory.buffer.byteLength - dataPtr) / elemSize32)) throw new _context.RuntimeError("wasm trap: out of bounds memory access");
		if (dataPtr % elemAlign32 !== 0) throw TypeError(`list pointer [${dataPtr}] is not aligned to ${elemAlign32}`);
		ctx.storagePtr = dataPtr;
		let val;
		if (typedArray !== void 0 && (_context.littleEndian || elemSize32 === 1)) {
			ctx.storagePtr = dataPtr + len * elemSize32;
			val = new typedArray(ctx.memory.buffer, dataPtr, len).slice();
		} else {
			let values = [];
			let scalar = $cm$scalarLiftValue(elemLiftFn, ctx.useDirectParams);
			for (let i = 0; i < len; i++) {
				let elemPtr = dataPtr + i * elemSize32;
				ctx.storagePtr = elemPtr;
				if (scalar) values.push(scalar(ctx));
				else {
					let [res, nextCtx] = elemLiftFn(ctx);
					values.push(res);
					ctx = nextCtx;
				}
				ctx.storagePtr = Math.max(ctx.storagePtr, elemPtr + elemSize32);
			}
			val = listValue(values);
		}
		originalPtr !== null && (ctx.storagePtr = originalPtr);
		originalLen !== null && (ctx.storageLen = originalLen);
		return [val, ctx];
	};
	return function liftFlatListInner(ctx) {
		let liftResults;
		if (knownLen !== void 0) {
			if (ctx.useDirectParams) {
				liftResults = [listValue($cm$copyParams(ctx, knownLen)), ctx];
				$cm$consumeParams(ctx, knownLen);
			} else {
				if (ctx.memory === null) throw Error(`memory missing while lifting known length (${knownLen}) list`);
				let originalLen = ctx.storageLen;
				ctx.storageLen = knownLen * elemSize32;
				liftResults = readValuesAndReset(ctx, null, originalLen, ctx.storagePtr, knownLen);
			}
		} else if (ctx.useDirectParams) {
			let dataPtr = $cm$readParam(ctx, 0) >>> 0;
			let len = $cm$readParam(ctx, 1);
			$cm$consumeParams(ctx, 2);
			ctx.useDirectParams = !1;
			let originalPtr = ctx.storagePtr;
			let originalLen = ctx.storageLen;
			ctx.storageLen = len * elemSize32;
			liftResults = readValuesAndReset(ctx, originalPtr, originalLen, dataPtr, len);
			ctx.useDirectParams = !0;
		} else {
			let originalLen = ctx.storageLen;
			ctx.storageLen = 8;
			let dataPtr = $cm$liftFlatU32Value(ctx);
			let len = $cm$liftFlatU32Value(ctx);
			let originalPtr = ctx.storagePtr;
			ctx.storagePtr = dataPtr;
			ctx.storageLen = len * elemSize32;
			liftResults = readValuesAndReset(ctx, originalPtr, originalLen, dataPtr, len);
		}
		return liftResults;
	};
}
function $cm$liftFlatEnum(_context, meta) {
	meta.isEnum = !0;
	let f = $cm$liftFlatVariant(_context, meta);
	return function liftFlatEnumInner(ctx) {
		let res = f(ctx);
		res[0] = res[0].tag;
		return res;
	};
}
function $cm$liftFlatResult(_context, meta) {
	let f = $cm$liftFlatVariant(_context, meta);
	return function liftFlatResultInner(ctx) {
		let res = f(ctx);
		let value = res[0];
		"val" in value || (value.val = void 0);
		return res;
	};
}
function $cm$liftFlatBorrow(componentTableIdx, size, memory, vals, storagePtr, storageLen) {
	throw Error("flat lift for borrowed resources is not supported!");
}
function $cm$lowerFlatBool(_context, ctx) {
	if (!ctx.memory) throw Error("missing memory for lower");
	if (ctx.vals.length !== 1) throw Error(`unexpected number [${ctx.vals.length}] of vals (expected 1)`);
	if (_context.strict && typeof ctx.vals[0] != "boolean") throw TypeError(`invalid bool value [${ctx.vals[0]}]`);
	$cm$memoryView(ctx).setUint8(ctx.storagePtr, +!!ctx.vals[0]);
	ctx.storagePtr += 1;
}
function $cm$lowerFlatU8(_context, ctx) {
	if (ctx.vals.length !== 1) throw Error(`unexpected number [${ctx.vals.length}] of vals (expected 1)`);
	_context.strict && !$cm$isUint8(ctx.vals[0]) && $cm$invalidNumericPrimitive("u8", ctx.vals[0]);
	if (!ctx.memory) throw Error("missing memory for lower");
	$cm$memoryView(ctx).setUint8(ctx.storagePtr, ctx.vals[0]);
	ctx.storagePtr += 1;
}
function $cm$lowerFlatU16(_context, ctx) {
	if (!ctx.memory) throw Error("missing memory for lower");
	if (ctx.vals.length !== 1) throw Error(`unexpected number [${ctx.vals.length}] of vals (expected 1)`);
	let rem = ctx.storagePtr % 2;
	rem !== 0 && (ctx.storagePtr += 2 - rem);
	_context.strict && !$cm$isUint16(ctx.vals[0]) && $cm$invalidNumericPrimitive("u16", ctx.vals[0]);
	$cm$memoryView(ctx).setUint16(ctx.storagePtr, ctx.vals[0], !0);
	ctx.storagePtr += 2;
}
function $cm$lowerFlatS32(_context, ctx) {
	if (ctx.vals.length !== 1) throw Error(`unexpected number [${ctx.vals.length}] of vals (expected 1)`);
	let rem = ctx.storagePtr % 4;
	rem !== 0 && (ctx.storagePtr += 4 - rem);
	_context.strict && !$cm$isInt32(ctx.vals[0]) && $cm$invalidNumericPrimitive("s32", ctx.vals[0]);
	$cm$memoryView(ctx).setInt32(ctx.storagePtr, ctx.vals[0], !0);
	ctx.storagePtr += 4;
}
function $cm$lowerFlatU32(_context, ctx) {
	if (ctx.vals.length !== 1) throw Error(`expected single value to lower, got [${ctx.vals.length}]`);
	let rem = ctx.storagePtr % 4;
	rem !== 0 && (ctx.storagePtr += 4 - rem);
	_context.strict && !$cm$isUint32(ctx.vals[0]) && $cm$invalidNumericPrimitive("u32", ctx.vals[0]);
	$cm$memoryView(ctx).setUint32(ctx.storagePtr, ctx.vals[0], !0);
	ctx.storagePtr += 4;
}
function $cm$lowerFlatU64(_context, ctx) {
	if (ctx.vals.length !== 1) throw Error("unexpected number of vals");
	let rem = ctx.storagePtr % 8;
	rem !== 0 && (ctx.storagePtr += 8 - rem);
	_context.strict && !$cm$isUint64(ctx.vals[0]) && $cm$invalidNumericPrimitive("u64", ctx.vals[0]);
	$cm$memoryView(ctx).setBigUint64(ctx.storagePtr, ctx.vals[0], !0);
	ctx.storagePtr += 8;
}
function $cm$lowerFlatFloat32(_context, ctx) {
	if (ctx.vals.length !== 1) throw Error("unexpected number of vals");
	let rem = ctx.storagePtr % 4;
	rem !== 0 && (ctx.storagePtr += 4 - rem);
	_context.strict && typeof ctx.vals[0] != "number" && $cm$invalidNumericPrimitive("f32", ctx.vals[0]);
	$cm$memoryView(ctx).setFloat32(ctx.storagePtr, ctx.vals[0], !0);
	ctx.storagePtr += 4;
}
function $cm$lowerFlatStringAny(_context, ctx) {
	switch (ctx.stringEncoding) {
		case "utf8": return $cm$lowerFlatStringUTF8(_context.utf8, ctx);
		case "utf16": return $cm$lowerFlatStringUTF16(_context.utf16, ctx);
		case "compact-utf16": {
			if (!ctx.realloc) throw Error("missing realloc during flat string lower");
			let { ptr, len } = $cm$compactUtf16Encode(_context.utf16, ctx.vals[0], ctx.realloc, ctx.memory);
			let view = $cm$memoryView(ctx);
			view.setUint32(ctx.storagePtr, ptr, !0);
			view.setUint32(ctx.storagePtr + 4, len, !0);
			ctx.storagePtr += 8;
			return;
		}
		default: throw Error(`missing/unrecognized/unsupported string encoding [${ctx.stringEncoding}]`);
	}
}
function $cm$lowerFlatStringUTF16(_context, ctx) {
	if (!ctx.realloc) throw Error("missing realloc during flat string lower");
	let { ptr, len } = $cm$utf16Encode(_context, ctx.vals[0], ctx.realloc, ctx.memory);
	let view = $cm$memoryView(ctx);
	view.setUint32(ctx.storagePtr, ptr, !0);
	view.setUint32(ctx.storagePtr + 4, len, !0);
	ctx.storagePtr += 8;
}
function $cm$lowerFlatStringUTF8(_context, ctx) {
	if (!ctx.realloc) throw Error("missing realloc during flat string lower");
	let { ptr, len } = $cm$utf8Encode(_context, ctx.vals[0], ctx.realloc, ctx.memory);
	let view = $cm$memoryView(ctx);
	view.setUint32(ctx.storagePtr, ptr, !0);
	view.setUint32(ctx.storagePtr + 4, len, !0);
	ctx.storagePtr += 8;
}
function $cm$lowerFlatRecord(meta) {
	let { fieldMetas, size32: recordSize32, align32: recordAlign32 } = meta;
	return function lowerFlatRecordInner(ctx) {
		let originalPtr = ctx.storagePtr;
		let r = ctx.vals[0];
		for (let [tag, lowerFn, size32, align32] of fieldMetas) {
			let rem = ctx.storagePtr % align32;
			rem !== 0 && (ctx.storagePtr += align32 - rem);
			let fieldPtr = ctx.storagePtr;
			ctx.vals = [r[tag]];
			lowerFn(ctx);
			ctx.storagePtr = Math.max(ctx.storagePtr, fieldPtr + size32);
		}
		ctx.storagePtr = Math.max(ctx.storagePtr, originalPtr + recordSize32);
		let rem = ctx.storagePtr % recordAlign32;
		rem !== 0 && (ctx.storagePtr += recordAlign32 - rem);
	};
}
function $cm$lowerFlatVariant(_context, meta) {
	let { variantSize32, variantAlign32, variantPayloadOffset32, caseMetas } = meta;
	let caseLookup = Object.create(null);
	for (let [idx, meta] of caseMetas.entries()) {
		let tag = meta[0];
		caseLookup[tag] = {
			discriminant: idx,
			meta
		};
	}
	return function lowerFlatVariantInner(ctx) {
		let { tag, val } = ctx.vals[0];
		let variantCase = caseLookup[tag];
		if (!variantCase) throw Error(`missing tag [${tag}] (valid tags: ${Object.keys(caseLookup)})`);
		let [, lowerFn] = variantCase.meta;
		let originalPtr = ctx.storagePtr;
		ctx.vals = [variantCase.discriminant];
		if (caseMetas.length < 256) $cm$lowerFlatU8(_context, ctx);
		else if (caseMetas.length >= 256 && caseMetas.length < 65536) $cm$lowerFlatU16(_context, ctx);
		else if (caseMetas.length >= 65536 && caseMetas.length < 4294967296) $cm$lowerFlatU32(_context, ctx);
		else throw Error(`unsupported number of cases [${caseMetas.length}]`);
		ctx.storagePtr = originalPtr + variantPayloadOffset32;
		ctx.vals = [val];
		lowerFn && lowerFn(ctx);
		ctx.storagePtr = Math.max(ctx.storagePtr, originalPtr + variantSize32);
		let rem = ctx.storagePtr % variantAlign32;
		rem !== 0 && (ctx.storagePtr += variantAlign32 - rem);
	};
}
function $cm$lowerFlatList(_context, meta) {
	let { elemLowerFn, knownLen, size32, elemSize32, elemAlign32, typedArray } = meta;
	if (!elemLowerFn) throw TypeError("missing/invalid element lower fn for list");
	return function lowerFlatListInner(ctx) {
		if (ctx.useDirectParams) {
			if ($cm$remainingParams(ctx) < 2) throw Error("insufficient params left to lower list");
			let storagePtr = $cm$readParam(ctx, 0) >>> 0;
			let elemCount = $cm$readParam(ctx, 1);
			$cm$consumeParams(ctx, 2);
			let list = ctx.vals[0];
			if (!list) throw Error("missing direct param value");
			if (elemCount !== list.length) throw Error("list length does not match allocated storage");
			let lowerCtx = $cm$createLowerContext({
				storagePtr,
				memory: ctx.memory,
				stringEncoding: ctx.stringEncoding,
				componentIdx: ctx.componentIdx,
				realloc: ctx.realloc,
				lowerResource: ctx.lowerResource,
				vals: []
			});
			for (let idx = 0; idx < list.length; idx++) {
				let elemPtr = storagePtr + idx * elemSize32;
				lowerCtx.storagePtr = elemPtr;
				lowerCtx.vals = list.slice(idx, idx + 1);
				elemLowerFn(lowerCtx);
				lowerCtx.storagePtr = Math.max(lowerCtx.storagePtr, elemPtr + elemSize32);
			}
			ctx.storagePtr = lowerCtx.storagePtr;
			return;
		}
		let elems = ctx.vals[0];
		let totalSizeBytes = knownLen === void 0 ? 8 : size32 ?? elems.length * elemSize32;
		if (ctx.storageLen !== void 0 && totalSizeBytes > ctx.storageLen) throw Error("not enough storage remaining for list flat lower");
		if (knownLen === void 0) {
			if (!ctx.realloc) throw Error("missing realloc during flat string lower");
			let dataPtr = ctx.realloc(0, 0, elemAlign32, elemSize32 * elems.length);
			ctx.vals[0] = dataPtr;
			$cm$lowerFlatU32(_context.numeric, ctx);
			ctx.vals[0] = elems.length;
			$cm$lowerFlatU32(_context.numeric, ctx);
			let origPtr = ctx.storagePtr;
			ctx.storagePtr = dataPtr;
			if (typedArray !== void 0 && elems instanceof typedArray && (_context.littleEndian || elemSize32 === 1)) new Uint8Array(ctx.memory.buffer, dataPtr, elems.byteLength).set(new Uint8Array(elems.buffer, elems.byteOffset, elems.byteLength));
			else for (let [idx, elem] of elems.entries()) {
				let elemPtr = dataPtr + idx * elemSize32;
				ctx.storagePtr = elemPtr;
				ctx.vals = [elem];
				elemLowerFn(ctx);
				ctx.storagePtr = Math.max(ctx.storagePtr, elemPtr + elemSize32);
			}
			ctx.storagePtr = origPtr;
		} else {
			if (elems.length !== knownLen) throw TypeError(`invalid list input of length [${elems.length}], must be length [${knownLen}]`);
			let originalPtr = ctx.storagePtr;
			for (let [idx, elem] of elems.entries()) {
				let elemPtr = originalPtr + idx * elemSize32;
				ctx.storagePtr = elemPtr;
				ctx.vals = [elem];
				elemLowerFn(ctx);
				ctx.storagePtr = Math.max(ctx.storagePtr, elemPtr + elemSize32);
			}
		}
	};
}
function $cm$lowerFlatTuple(meta) {
	let { elemLowerMetas, size32: tupleSize32, align32: tupleAlign32 } = meta;
	return function lowerFlatTupleInner(ctx) {
		let originalPtr = ctx.storagePtr;
		let tuple = ctx.vals[0];
		for (let [idx, [lowerFn, size32, align32]] of elemLowerMetas.entries()) {
			let rem = ctx.storagePtr % align32;
			rem !== 0 && (ctx.storagePtr += align32 - rem);
			let elemPtr = ctx.storagePtr;
			ctx.vals = [tuple[idx]];
			lowerFn(ctx);
			ctx.storagePtr = Math.max(ctx.storagePtr, elemPtr + size32);
		}
		ctx.storagePtr = Math.max(ctx.storagePtr, originalPtr + tupleSize32);
		let rem = ctx.storagePtr % tupleAlign32;
		rem !== 0 && (ctx.storagePtr += tupleAlign32 - rem);
	};
}
function $cm$lowerFlatEnum(_context, meta) {
	let f = $cm$lowerFlatVariant(_context, meta);
	return function lowerFlatEnumInner(ctx) {
		let v = ctx.vals[0];
		typeof v == "object" && v && Object.keys(v).length === 2 && "tag" in v || (ctx.vals[0] = { tag: v });
		f(ctx);
	};
}
function $cm$lowerFlatOption(_context, meta) {
	let { payloadMaybeNull } = meta;
	let f = $cm$lowerFlatVariant(_context, meta);
	return function lowerFlatOptionInner(ctx) {
		let v = ctx.vals[0];
		v == null ? ctx.vals[0] = { tag: "none" } : payloadMaybeNull ? (typeof v != "object" || Object.keys(v).length !== 2 || !("tag" in v) || v.tag !== "some" && v.tag !== "none" || !("val" in v)) && (ctx.vals[0] = {
			tag: "some",
			val: v
		}) : ctx.vals[0] = {
			tag: "some",
			val: v
		};
		f(ctx);
	};
}
function $cm$lowerFlatResult(_context, meta) {
	let f = $cm$lowerFlatVariant(_context, meta);
	return function lowerFlatResultInner(ctx) {
		let v = ctx.vals[0];
		typeof v == "object" && v && Object.keys(v).length === 2 && "tag" in v && (v.tag === "ok" || v.tag === "err") && "val" in v || (ctx.vals[0] = {
			tag: "ok",
			val: v
		});
		f(ctx);
	};
}
function $cm$lowerFlatOwn(_context, meta) {
	let { lowerFn, componentIdx, tableIdx } = meta;
	return function lowerFlatOwnInner(ctx) {
		if (ctx.componentIdx !== componentIdx) throw Error(`component index mismatch (expected [${componentIdx}], lift called from [${ctx.componentIdx}])`);
		let obj = ctx.vals[0];
		if (obj == null) throw Error("missing resource");
		let handle = ctx.lowerResource ? ctx.lowerResource(obj, tableIdx) : lowerFn(obj);
		ctx.vals[0] = handle;
		$cm$lowerFlatU32(_context, ctx);
	};
}
let $cm$dropFutureValue;
function $cm$defineBaseFutureValue() {
	return class BaseFutureValue {
		static {
			$cm$dropFutureValue = (value) => value.#drop();
		}
		#$1a;
		#$87;
		#$83;
		#$1c;
		#$1d = !1;
		#$19 = !1;
		#$7e;
		#$35 = 0;
		#$90;
		constructor(disposeSymbol, store, start, dropFn) {
			this.#$1a = disposeSymbol;
			this.#$87 = store;
			if (typeof start != "function") throw TypeError("future start operation must be a function");
			this.#$83 = start;
			this.#$1c = dropFn;
			this.#$90 = this.#then.bind(this);
		}
		get then() {
			return this.#$35 === 0 ? this.#$90 : void 0;
		}
		#read() {
			this.#$7e ||= Promise.resolve().then(this.#$83);
			return this.#$7e;
		}
		resolveAsValue(resolve) {
			this.#$35++;
			try {
				resolve(this);
			} finally {
				this.#$35--;
			}
		}
		#deliver(resolve, value) {
			if (typeof value == "object" && value && #$87 in value && value.#$87 === this.#$87) {
				value.resolveAsValue(resolve);
				return;
			}
			resolve(value);
		}
		#then(resolve, reject) {
			let droppedError = () => Error("future was dropped");
			return (this.#$1d ? Promise.reject(droppedError()) : this.#read()).then((box) => {
				if (this.#$1d) {
					if (typeof reject == "function") return reject(droppedError());
					throw droppedError();
				}
				this.#$19 = !0;
				return this.#deliver(resolve, box.value);
			}, reject);
		}
		#drop() {
			if (this.#$1d) return;
			this.#$1d = !0;
			this.#$1c?.();
			this.#$7e?.then((box) => {
				this.#$19 || $cm$disposeHostValue(this.#$1a, box.value);
			}, () => {});
		}
	};
}
let $cm$sharedBaseFutureValue;
function $cm$initializeFutureValueClass(disposeSymbol) {
	let BaseFutureValue = $cm$sharedBaseFutureValue ??= $cm$defineBaseFutureValue();
	let store = {};
	return class FutureValue extends BaseFutureValue {
		constructor(start, dropFn) {
			super(disposeSymbol, store, start, dropFn);
		}
		[disposeSymbol]() {
			$cm$dropFutureValue(this);
		}
	};
}
const createNewCurrentImplicitThread = $cm$createNewCurrentImplicitThread;
const getCurrentTask = $cm$getCurrentTask;
const guardCannotLeave = $cm$guardCannotLeave;
const _jcoInitializeAsyncSubtaskClass = $cm$initializeAsyncSubtaskClass;
const _jcoInitializeAsyncTaskClass = $cm$initializeAsyncTaskClass;
const _jcoInitializeAsyncThreadClass = $cm$initializeAsyncThreadClass;
const _jcoInitializeCurrentComponentIdxs = $cm$initializeCurrentComponentIdxs;
const _jcoInitializeCurrentTaskIds = $cm$initializeCurrentTaskIds;
const _jcoInitializeCurrentTaskMayBlock = $cm$initializeCurrentTaskMayBlock;
const _jcoInitializeTasksByComponent = $cm$initializeTasksByComponent;
const _lowerImportBackwardsCompat = $cm$lowerImportBackwardsCompat;
const _checkIdle = $cm$checkIdle;
const getOrCreateAsyncState = $cm$getOrCreateAsyncState;
const _guardMayLeave = $cm$guardMayLeave;
const _guardTrap = $cm$guardTrap;
const _jcoInitializeComponentAsyncStateClass = $cm$initializeComponentAsyncStateClass;
const _jcoInitializeComponentAsyncStates = $cm$initializeComponentAsyncStates;
const _jcoInitializeCoreTrapMessages = $cm$initializeCoreTrapMessages;
const _jcoInitializeInstanceFlags = $cm$initializeInstanceFlags;
const _jcoInitializeStoreAsyncState = $cm$initializeStoreAsyncState;
const _jcoInitializeStoreTrap = $cm$initializeStoreTrap;
const _postReturnTrap = $cm$postReturnTrap;
const _reportTrap = $cm$reportTrap;
const _stopInstance = $cm$stopInstance;
const _trackHostOperation = $cm$trackHostOperation;
const _whenIdle = $cm$whenIdle;
const toInt32 = $cm$toInt32;
const toUint32 = $cm$toUint32;
const toUint64 = $cm$toUint64;
const fetchCompile = $cm$fetchCompile;
const _getGlobalCurrentThreadMeta = $cm$getCurrentTaskMeta;
const getErrorPayload = $cm$getErrorPayload;
const _jcoInitializeAsyncDeterminism = $cm$initializeAsyncDeterminism;
const _jcoInitializeAsyncEventCodes = $cm$initializeAsyncEventCodes;
const _jcoInitializeComponentErrorClass = $cm$initializeComponentErrorClass;
const _jcoInitializeComponentMemoryMap = $cm$initializeComponentMemoryMap;
const _jcoInitializeEndianness = $cm$initializeEndianness;
const _jcoInitializeFileCompileCache = $cm$initializeFileCompileCache;
const _jcoInitializeHasOwnProperty = $cm$initializeHasOwnProperty;
const _jcoInitializeRepTableClass = $cm$initializeRepTableClass;
const _jcoInitializeRuntimeErrorConstructor = $cm$initializeRuntimeErrorConstructor;
const _jcoInitializeSymbolCabiDispose = $cm$initializeSymbolCabiDispose;
const _jcoInitializeSymbolDispose = $cm$initializeSymbolDispose;
const _jcoInitializeSymbolResourceHandle = $cm$initializeSymbolResourceHandle;
const _jcoInitializeSymbolResourceRep = $cm$initializeSymbolResourceRep;
const _jcoInitializeTaskRegisters = $cm$initializeTaskRegisters;
const _withGlobalCurrentThreadMeta = $cm$withCurrentTaskMeta;
const _jcoInitializeFutureValueClass = $cm$initializeFutureValueClass;
const _jcoInitializeFutures = $cm$initializeFutures;
const dataView = $cm$dataView;
const _jcoInitializeDataViewCache = $cm$initializeDataViewCache;
const _decodeUtf8 = $cm$decodeUtf8;
const _jcoInitializeLiftVariant = $cm$initializeLiftVariant;
const _liftFlatBorrow = $cm$liftFlatBorrow;
const _liftFlatEnum = $cm$liftFlatEnum;
const _liftFlatFloat32 = $cm$liftFlatFloat32;
const _liftFlatList = $cm$liftFlatList;
const _liftFlatResult = $cm$liftFlatResult;
const _liftFlatS32 = $cm$liftFlatS32;
const _liftFlatStringAny = $cm$liftFlatStringAny;
const _liftFlatU64 = $cm$liftFlatU64;
const _liftFlatU8 = $cm$liftFlatU8;
const _liftFlatVariant = $cm$liftFlatVariant;
const _lowerFlatBool = $cm$lowerFlatBool;
const _lowerFlatEnum = $cm$lowerFlatEnum;
const _lowerFlatFloat32 = $cm$lowerFlatFloat32;
const _lowerFlatList = $cm$lowerFlatList;
const _lowerFlatOption = $cm$lowerFlatOption;
const _lowerFlatOwn = $cm$lowerFlatOwn;
const _lowerFlatRecord = $cm$lowerFlatRecord;
const _lowerFlatResult = $cm$lowerFlatResult;
const _lowerFlatS32 = $cm$lowerFlatS32;
const _lowerFlatStringAny = $cm$lowerFlatStringAny;
const _lowerFlatTuple = $cm$lowerFlatTuple;
const _lowerFlatU32 = $cm$lowerFlatU32;
const _lowerFlatU64 = $cm$lowerFlatU64;
const _lowerFlatVariant = $cm$lowerFlatVariant;
const _jcoInitializeCurrentBorrows = $cm$initializeCurrentBorrows;
const _jcoInitializeHandleIndexSpaces = $cm$initializeHandleIndexSpaces;
const _jcoInitializeHandleTables = $cm$initializeHandleTables;
const _jcoInitializeResourceScopeCounter = $cm$initializeResourceScopeCounter;
const _jcoInitializeResourceScopeTasks = $cm$initializeResourceScopeTasks;
const rscTableCreateOwn = $cm$tableCreateOwn;
const T_FLAG = $cm$tableFlag;
const rscTableGet = $cm$tableGet;
const rscTableRemove = $cm$tableRemove;
const _jcoInitializeStreams = $cm$initializeStreams;
const _jcoInitializeUtf16Decoder = $cm$initializeUtf16Decoder;
const _jcoInitializeUtf16Encoding = $cm$initializeUtf16Encoding;
const _jcoInitializeUtf8Decoder = $cm$initializeUtf8Decoder;
const _jcoInitializeUtf8Encoder = $cm$initializeUtf8Encoder;
const _utf8AllocateAndEncode = $cm$utf8Encode;
const _jcoInitializeWaitableClass = $cm$initializeWaitableClass;
export function instantiate(getCoreModule, imports, instantiateCore, options) {
	let WebAssembly = options?.shim?.globals?.WebAssembly ?? globalThis.WebAssembly;
	if (instantiateCore === void 0) {
		if (WebAssembly === void 0) throw Error("no WebAssembly implementation is available: pass instantiateCore or options.shim.globals.WebAssembly");
		instantiateCore = (module, importObject) => WebAssembly.instantiate(module, importObject);
	}
	let _jcoDataViewCacheContext = _jcoInitializeDataViewCache();
	let _jcoStrictNumericContext = { strict: !1 };
	let TEXT_DECODER_UTF8 = _jcoInitializeUtf8Decoder();
	let TEXT_ENCODER_UTF8 = _jcoInitializeUtf8Encoder();
	let HANDLE_INDEX_SPACES = _jcoInitializeHandleIndexSpaces();
	let _jcoResourceTableGetContext = { RuntimeError: WebAssembly.RuntimeError };
	let RESOURCE_SCOPE_TASKS = _jcoInitializeResourceScopeTasks();
	let _jcoResourceRemoveContext = {
		RuntimeError: WebAssembly.RuntimeError,
		indexSpaces: HANDLE_INDEX_SPACES,
		scopeTasks: RESOURCE_SCOPE_TASKS
	};
	let _jcoCurrentBorrowContext = _jcoInitializeCurrentBorrows();
	let ASYNC_STATE = _jcoInitializeComponentAsyncStates();
	let Waitable = _jcoInitializeWaitableClass();
	let RepTable = _jcoInitializeRepTableClass(_jcoResourceTableGetContext);
	let INSTANCE_FLAGS = _jcoInitializeInstanceFlags();
	let STORE_TRAP = _jcoInitializeStoreTrap(options?.onTrap ?? null);
	let CORE_TRAP_MESSAGES = _jcoInitializeCoreTrapMessages({
		unreachable: "wasm trap: wasm `unreachable` instruction executed",
		"memory access out of bounds": "wasm trap: out of bounds memory access",
		"divide by zero": "wasm trap: integer divide by zero",
		"remainder by zero": "wasm trap: integer divide by zero",
		"divide result unrepresentable": "wasm trap: integer overflow",
		"float unrepresentable in integer range": "wasm trap: invalid conversion to integer",
		"table index is out of bounds": "wasm trap: undefined element: out of bounds table access",
		"function signature mismatch": "wasm trap: indirect call type mismatch",
		"call stack exhausted": "wasm trap: call stack exhausted"
	});
	let _jcoComponentNormalizeTrapContext = {
		RuntimeError: WebAssembly.RuntimeError,
		messages: CORE_TRAP_MESSAGES
	};
	let STORE_ASYNC_STATE = _jcoInitializeStoreAsyncState();
	let _jcoComponentDeadlockContext = {
		RuntimeError: WebAssembly.RuntimeError,
		storeTrap: STORE_TRAP,
		storeAsyncState: STORE_ASYNC_STATE,
		asyncState: ASYNC_STATE
	};
	let _jcoComponentStateLookupContext = {
		asyncState: ASYNC_STATE,
		ComponentAsyncState: _jcoInitializeComponentAsyncStateClass({
			RuntimeError: WebAssembly.RuntimeError,
			RepTable,
			indexSpaces: HANDLE_INDEX_SPACES,
			instanceFlags: INSTANCE_FLAGS,
			storeTrap: STORE_TRAP,
			normalization: _jcoComponentNormalizeTrapContext,
			cannotEnter: "wasm trap: cannot enter component instance",
			deadlock: _jcoComponentDeadlockContext,
			Waitable,
			reportTrap: (err) => _reportTrap(_jcoComponentReportTrapContext, err),
			checkIdle: () => _checkIdle(_jcoComponentIdleContext)
		})
	};
	let CURRENT_TASK_META = _jcoInitializeTaskRegisters();
	let _jcoThreadLookupContext = {
		lookup: _jcoComponentStateLookupContext,
		registers: CURRENT_TASK_META
	};
	let ASYNC_TASKS_BY_COMPONENT_IDX = _jcoInitializeTasksByComponent();
	let _jcoTaskLookupContext = {
		tasks: ASYNC_TASKS_BY_COMPONENT_IDX,
		registers: CURRENT_TASK_META
	};
	let GLOBAL_COMPONENT_MEMORY_MAP = _jcoInitializeComponentMemoryMap();
	let symbolDispose = _jcoInitializeSymbolDispose();
	let AsyncSubtask = _jcoInitializeAsyncSubtaskClass({
		RuntimeError: WebAssembly.RuntimeError,
		lookup: _jcoComponentStateLookupContext,
		memories: GLOBAL_COMPONENT_MEMORY_MAP,
		disposeSymbol: symbolDispose
	});
	let _jcoComponentPostReturnTrapContext = {
		RuntimeError: WebAssembly.RuntimeError,
		lookup: _jcoComponentStateLookupContext,
		stackOverflow: "wasm trap: call stack exhausted",
		uncaughtException: "wasm trap: uncaught exception propagated out of component"
	};
	let _jcoComponentRecordTrapContext = {
		RuntimeError: WebAssembly.RuntimeError,
		registers: CURRENT_TASK_META,
		lookup: _jcoComponentStateLookupContext
	};
	let WebAssemblyRuntimeError = _jcoInitializeRuntimeErrorConstructor(WebAssembly);
	let ASYNC_EVENT_CODE = _jcoInitializeAsyncEventCodes();
	let ASYNC_DETERMINISM = _jcoInitializeAsyncDeterminism("random");
	let _jcoResourceScopeCounterContext = _jcoInitializeResourceScopeCounter();
	let ASYNC_CURRENT_TASK_IDS = _jcoInitializeCurrentTaskIds();
	let ASYNC_CURRENT_COMPONENT_IDXS = _jcoInitializeCurrentComponentIdxs();
	let _jcoTaskClearContext = {
		tasks: ASYNC_TASKS_BY_COMPONENT_IDX,
		taskIds: ASYNC_CURRENT_TASK_IDS,
		componentIdxs: ASYNC_CURRENT_COMPONENT_IDXS,
		checkIdle: () => _checkIdle(_jcoComponentIdleContext)
	};
	let FutureValue = _jcoInitializeFutureValueClass(symbolDispose);
	let _jcoTaskCreateContext = {
		AsyncTask: _jcoInitializeAsyncTaskClass({
			RuntimeError: WebAssemblyRuntimeError,
			postReturn: _jcoComponentPostReturnTrapContext,
			traps: _jcoComponentRecordTrapContext,
			AsyncSubtask,
			Waitable,
			lookup: _jcoComponentStateLookupContext,
			events: ASYNC_EVENT_CODE,
			determinism: ASYNC_DETERMINISM,
			scopeCounter: _jcoResourceScopeCounterContext,
			scopeTasks: RESOURCE_SCOPE_TASKS,
			storeTrap: STORE_TRAP,
			clearing: _jcoTaskClearContext,
			registers: CURRENT_TASK_META,
			FutureValue
		}),
		AsyncThread: _jcoInitializeAsyncThreadClass({
			lookup: _jcoComponentStateLookupContext,
			registers: CURRENT_TASK_META,
			traps: _jcoComponentRecordTrapContext
		}),
		tasks: ASYNC_TASKS_BY_COMPONENT_IDX,
		taskIds: ASYNC_CURRENT_TASK_IDS,
		componentIdxs: ASYNC_CURRENT_COMPONENT_IDXS
	};
	let _jcoComponentMayLeaveContext = {
		RuntimeError: WebAssembly.RuntimeError,
		instanceFlags: INSTANCE_FLAGS
	};
	let _jcoTaskCompatImportContext = {
		tasks: ASYNC_TASKS_BY_COMPONENT_IDX,
		registers: CURRENT_TASK_META,
		lookup: _jcoComponentStateLookupContext,
		creation: _jcoTaskCreateContext,
		mayLeave: _jcoComponentMayLeaveContext,
		events: ASYNC_EVENT_CODE
	};
	let CURRENT_TASK_MAY_BLOCK = _jcoInitializeCurrentTaskMayBlock(WebAssembly !== void 0 && { Global: WebAssembly.Global });
	let _jcoLiftStringContext = {
		RuntimeError: WebAssemblyRuntimeError,
		utf8: TEXT_DECODER_UTF8,
		utf16: _jcoInitializeUtf16Decoder()
	};
	let _jcoLiftVariantContext = _jcoInitializeLiftVariant();
	let isLE = _jcoInitializeEndianness();
	let _jcoLiftListContext = {
		RuntimeError: WebAssemblyRuntimeError,
		littleEndian: isLE
	};
	let _jcoLowerStringContext = {
		utf8: TEXT_ENCODER_UTF8,
		utf16: _jcoInitializeUtf16Encoding()
	};
	let _jcoLowerListContext = {
		numeric: _jcoStrictNumericContext,
		littleEndian: isLE
	};
	let STREAMS = _jcoInitializeStreams(RepTable);
	let FUTURES = _jcoInitializeFutures(RepTable);
	let _jcoComponentStopContext = {
		RuntimeError: WebAssembly.RuntimeError,
		storeTrap: STORE_TRAP,
		storeAsyncState: STORE_ASYNC_STATE,
		asyncState: ASYNC_STATE,
		tasks: ASYNC_TASKS_BY_COMPONENT_IDX,
		symbolDispose,
		RepTable,
		channels: [STREAMS, FUTURES]
	};
	let _jcoComponentIdleContext = {
		storeTrap: STORE_TRAP,
		storeAsyncState: STORE_ASYNC_STATE,
		tasks: ASYNC_TASKS_BY_COMPONENT_IDX
	};
	let _jcoComponentReportTrapContext = {
		RuntimeError: WebAssembly.RuntimeError,
		storeTrap: STORE_TRAP,
		normalization: _jcoComponentNormalizeTrapContext
	};
	let _jcoComponentHostOperationContext = {
		RuntimeError: WebAssembly.RuntimeError,
		storeTrap: STORE_TRAP,
		storeAsyncState: STORE_ASYNC_STATE,
		asyncState: ASYNC_STATE,
		symbolDispose
	};
	let _jcoFetchCompileContext = {
		WebAssembly,
		nodejsCompat: !0,
		fileCache: _jcoInitializeFileCompileCache(!0)
	};
	let symbolCabiDispose = _jcoInitializeSymbolCabiDispose();
	let symbolRscHandle = _jcoInitializeSymbolResourceHandle();
	let symbolRscRep = _jcoInitializeSymbolResourceRep();
	let HANDLE_TABLES = _jcoInitializeHandleTables();
	let ComponentError = _jcoInitializeComponentErrorClass();
	let hasOwnProperty = _jcoInitializeHasOwnProperty();
	WebAssembly.RuntimeError;
	getCoreModule ||= (name) => fetchCompile(_jcoFetchCompileContext, new URL("./" + name, import.meta.url));
	let module0 = getCoreModule("mtp-core.core.wasm");
	Promise.resolve(module0).catch(() => {});
	let module1 = getCoreModule("mtp-core.core2.wasm");
	Promise.resolve(module1).catch(() => {});
	let module2 = getCoreModule("mtp-core.core3.wasm");
	Promise.resolve(module2).catch(() => {});
	let module3 = getCoreModule("mtp-core.core4.wasm");
	Promise.resolve(module3).catch(() => {});
	let { configSave, errorReport, hostDispatch, traceEvent } = imports["mtp:core/host-callbacks"];
	if (configSave === void 0) {
		let err = Error("unexpectedly undefined instance import 'configSave', was 'configSave' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	if (errorReport === void 0) {
		let err = Error("unexpectedly undefined instance import 'errorReport', was 'errorReport' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	if (hostDispatch === void 0) {
		let err = Error("unexpectedly undefined instance import 'hostDispatch', was 'hostDispatch' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	if (traceEvent === void 0) {
		let err = Error("unexpectedly undefined instance import 'traceEvent', was 'traceEvent' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	let { getArguments } = imports["wasi:cli/environment"];
	if (getArguments === void 0) {
		let err = Error("unexpectedly undefined instance import 'getArguments', was 'getArguments' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	let { exit } = imports["wasi:cli/exit"];
	if (exit === void 0) {
		let err = Error("unexpectedly undefined instance import 'exit', was 'exit' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	let { getStderr } = imports["wasi:cli/stderr"];
	if (getStderr === void 0) {
		let err = Error("unexpectedly undefined instance import 'getStderr', was 'getStderr' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	let { getStdin } = imports["wasi:cli/stdin"];
	if (getStdin === void 0) {
		let err = Error("unexpectedly undefined instance import 'getStdin', was 'getStdin' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	let { getStdout } = imports["wasi:cli/stdout"];
	if (getStdout === void 0) {
		let err = Error("unexpectedly undefined instance import 'getStdout', was 'getStdout' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	let { getDirectories } = imports["wasi:filesystem/preopens"];
	if (getDirectories === void 0) {
		let err = Error("unexpectedly undefined instance import 'getDirectories', was 'getDirectories' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	let { Descriptor, filesystemErrorCode } = imports["wasi:filesystem/types"];
	if (Descriptor === void 0) {
		let err = Error("unexpectedly undefined instance import 'Descriptor', was 'Descriptor' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	if (filesystemErrorCode === void 0) {
		let err = Error("unexpectedly undefined instance import 'filesystemErrorCode', was 'filesystemErrorCode' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	let { Error: Error$1 } = imports["wasi:io/error"];
	if (Error$1 === void 0) {
		let err = Error("unexpectedly undefined instance import 'Error$1', was 'Error' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	let { InputStream, OutputStream } = imports["wasi:io/streams"];
	if (InputStream === void 0) {
		let err = Error("unexpectedly undefined instance import 'InputStream', was 'InputStream' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	if (OutputStream === void 0) {
		let err = Error("unexpectedly undefined instance import 'OutputStream', was 'OutputStream' available at instantiation?");
		console.error("ERROR:", err.toString());
		throw err;
	}
	let gen = (function* _initGenerator() {
		let instanceFlags0 = new WebAssembly.Global({
			value: "i32",
			mutable: !0
		}, 1);
		INSTANCE_FLAGS.set(0, instanceFlags0);
		let exports0;
		let _trampoline0 = function(arg0) {
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "configSave",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				ret = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => configSave(arg0), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			let taskResult0 = +!!ret;
			task.resolve([taskResult0]);
			task.exit();
			return taskResult0;
		};
		_trampoline0.fnName = "mtp:core/host-callbacks@0.2.0#configSave";
		let exports1;
		let handleTable1 = [T_FLAG, 0];
		handleTable1._createdReps = new Set();
		handleTable1._componentIdx = 0;
		handleTable1._resourceKind = "host-defined resource";
		let captureTable1 = new Map();
		let captureCnt1 = 0;
		STORE_TRAP.resourceTables.push({
			handles: handleTable1,
			captures: captureTable1
		});
		HANDLE_TABLES[1] = handleTable1;
		let _trampoline6 = function() {
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "getStderr",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				ret = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => getStderr(), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			if (!(ret instanceof OutputStream)) throw TypeError("Resource error: Not a valid \"OutputStream\" resource.");
			var handle0 = ret[symbolRscHandle];
			if (!handle0) {
				let rep = (ret[symbolRscRep] ?? ++captureCnt1) >>> 0;
				captureTable1.set(rep, ret);
				handle0 = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable1, rep);
			}
			task.resolve([handle0]);
			task.exit();
			return handle0;
		};
		_trampoline6.fnName = "wasi:cli/stderr@0.2.2#getStderr";
		let handleTable2 = [T_FLAG, 0];
		handleTable2._createdReps = new Set();
		handleTable2._componentIdx = 0;
		handleTable2._resourceKind = "host-defined resource";
		handleTable2._resourcePeers = handleTable1._resourcePeers ??= [handleTable1];
		handleTable2._resourcePeers.push(handleTable2);
		let captureTable2 = new Map();
		let captureCnt2 = 0;
		STORE_TRAP.resourceTables.push({
			handles: handleTable2,
			captures: captureTable2
		});
		HANDLE_TABLES[2] = handleTable2;
		let _trampoline7 = function() {
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "getStdin",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				ret = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => getStdin(), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			if (!(ret instanceof InputStream)) throw TypeError("Resource error: Not a valid \"InputStream\" resource.");
			var handle0 = ret[symbolRscHandle];
			if (!handle0) {
				let rep = (ret[symbolRscRep] ?? ++captureCnt2) >>> 0;
				captureTable2.set(rep, ret);
				handle0 = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable2, rep);
			}
			task.resolve([handle0]);
			task.exit();
			return handle0;
		};
		_trampoline7.fnName = "wasi:cli/stdin@0.2.2#getStdin";
		let _trampoline8 = function() {
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "getStdout",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				ret = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => getStdout(), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			if (!(ret instanceof OutputStream)) throw TypeError("Resource error: Not a valid \"OutputStream\" resource.");
			var handle0 = ret[symbolRscHandle];
			if (!handle0) {
				let rep = (ret[symbolRscRep] ?? ++captureCnt1) >>> 0;
				captureTable1.set(rep, ret);
				handle0 = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable1, rep);
			}
			task.resolve([handle0]);
			task.exit();
			return handle0;
		};
		_trampoline8.fnName = "wasi:cli/stdout@0.2.2#getStdout";
		let _trampoline9 = function(arg0) {
			let variant0;
			switch (arg0) {
				case 0:
					variant0 = {
						tag: "ok",
						val: void 0
					};
					break;
				case 1:
					variant0 = {
						tag: "err",
						val: void 0
					};
					break;
				default: throw TypeError("invalid variant discriminant for expected");
			}
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "exit",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				_withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => exit(variant0), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			task.resolve([ret]);
			task.exit();
		};
		_trampoline9.fnName = "wasi:cli/exit@0.2.2#exit";
		let exports2;
		let memory0;
		let realloc0;
		let realloc1;
		let _trampoline10 = function(arg0, arg1, arg2, arg3, arg4, arg5) {
			var ptr0 = arg1 >>> 0 >>> 0;
			var len0 = arg2 >>> 0;
			var buffer0 = memory0.buffer;
			if (ptr0 + len0 * 1 > buffer0.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
			var result0 = _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer0, ptr0, len0));
			var len3 = arg4;
			var base3 = arg3 >>> 0 >>> 0;
			if (base3 < 0 || len3 < 0 || len3 > 22369621 || base3 > memory0.buffer.byteLength || len3 > Math.floor((memory0.buffer.byteLength - base3) / 12)) throw new WebAssemblyRuntimeError("wasm trap: out of bounds memory access");
			if (base3 % 4 != 0) throw TypeError(`list pointer [${base3}] is not aligned to 4`);
			var result3 = [];
			for (let i = 0; i < len3; i++) {
				let base = base3 + i * 12;
				let variant2;
				switch (dataView(_jcoDataViewCacheContext, memory0).getUint8(base + 0, !0)) {
					case 0:
						variant2 = {
							tag: "int-val",
							val: dataView(_jcoDataViewCacheContext, memory0).getInt32(base + 4, !0)
						};
						break;
					case 1:
						variant2 = {
							tag: "float-val",
							val: dataView(_jcoDataViewCacheContext, memory0).getFloat32(base + 4, !0)
						};
						break;
					case 2:
						var ptr1 = dataView(_jcoDataViewCacheContext, memory0).getUint32(base + 4, !0) >>> 0;
						var len1 = dataView(_jcoDataViewCacheContext, memory0).getUint32(base + 8, !0) >>> 0;
						var buffer1 = memory0.buffer;
						if (ptr1 + len1 * 1 > buffer1.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
						variant2 = {
							tag: "str-val",
							val: _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer1, ptr1, len1))
						};
						break;
					case 3:
						variant2 = { tag: "null-val" };
						break;
					default: throw TypeError("invalid variant discriminant for ArgValue");
				}
				result3.push(variant2);
			}
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "hostDispatch",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				ret = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => hostDispatch(arg0, result0, result3), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			var { value: v4_0, error: v4_1 } = ret;
			var variant6 = v4_0;
			switch (variant6.tag) {
				case "int-val": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg5 >>> 0) + 0, 0, !0);
					dataView(_jcoDataViewCacheContext, memory0).setInt32((arg5 >>> 0) + 4, toInt32(_jcoStrictNumericContext, e), !0);
					break;
				}
				case "float-val": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg5 >>> 0) + 0, 1, !0);
					dataView(_jcoDataViewCacheContext, memory0).setFloat32((arg5 >>> 0) + 4, +e, !0);
					break;
				}
				case "str-val": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg5 >>> 0) + 0, 2, !0);
					var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, e, realloc0, memory0);
					var ptr5 = encodeRes.ptr;
					var len5 = encodeRes.len;
					dataView(_jcoDataViewCacheContext, memory0).setUint32((arg5 >>> 0) + 8, len5, !0);
					dataView(_jcoDataViewCacheContext, memory0).setUint32((arg5 >>> 0) + 4, ptr5, !0);
					break;
				}
				case "null-val":
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg5 >>> 0) + 0, 3, !0);
					break;
				default: throw TypeError(`invalid variant tag value \`${JSON.stringify(variant6.tag)}\` (received \`${variant6}\`) specified for \`ArgValue\``);
			}
			var variant10 = v4_1;
			if (variant10 == null) dataView(_jcoDataViewCacheContext, memory0).setInt8((arg5 >>> 0) + 12, 0, !0);
			else {
				let e = variant10;
				dataView(_jcoDataViewCacheContext, memory0).setInt8((arg5 >>> 0) + 12, 1, !0);
				var { kind: v7_0, message: v7_1 } = e;
				var val8 = v7_0;
				let enum8;
				switch (val8) {
					case "unknown":
						enum8 = 0;
						break;
					case "var-not-set":
						enum8 = 1;
						break;
					case "cycle-detected":
						enum8 = 2;
						break;
					case "missing-return":
						enum8 = 3;
						break;
					case "arg-count-mismatch":
						enum8 = 4;
						break;
					case "missing-arg":
						enum8 = 5;
						break;
					case "unknown-arg":
						enum8 = 6;
						break;
					case "type-mismatch":
						enum8 = 7;
						break;
					case "host-dispatch-failed":
						enum8 = 8;
						break;
					default:
						v7_0 instanceof Error && console.error(v7_0);
						throw TypeError(`"${val8}" is not one of the cases of runtime-error-kind`);
				}
				dataView(_jcoDataViewCacheContext, memory0).setInt8((arg5 >>> 0) + 16, enum8, !0);
				var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, v7_1, realloc0, memory0);
				var ptr9 = encodeRes.ptr;
				var len9 = encodeRes.len;
				dataView(_jcoDataViewCacheContext, memory0).setUint32((arg5 >>> 0) + 24, len9, !0);
				dataView(_jcoDataViewCacheContext, memory0).setUint32((arg5 >>> 0) + 20, ptr9, !0);
			}
			task.resolve([ret]);
			task.exit();
		};
		_trampoline10.fnName = "mtp:core/host-callbacks@0.2.0#hostDispatch";
		let _trampoline11 = function(arg0, arg1, arg2, arg3, arg4) {
			let enum0;
			switch (arg1) {
				case 0:
					enum0 = "action-enter";
					break;
				case 1:
					enum0 = "action-exit";
					break;
				case 2:
					enum0 = "event-enter";
					break;
				case 3:
					enum0 = "event-exit";
					break;
				case 4:
					enum0 = "fn-enter";
					break;
				case 5:
					enum0 = "fn-exit";
					break;
				case 6:
					enum0 = "cond-eval";
					break;
				case 7:
					enum0 = "loop-iter";
					break;
				case 8:
					enum0 = "note";
					break;
				case 9:
					enum0 = "error";
					break;
				default: throw TypeError("invalid discriminant specified for TraceKind");
			}
			var ptr1 = arg2 >>> 0 >>> 0;
			var len1 = arg3 >>> 0;
			var buffer1 = memory0.buffer;
			if (ptr1 + len1 * 1 > buffer1.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
			var result1 = _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer1, ptr1, len1));
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "traceEvent",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				_withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => traceEvent(arg0, enum0, result1, arg4), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			task.resolve([ret]);
			task.exit();
		};
		_trampoline11.fnName = "mtp:core/host-callbacks@0.2.0#traceEvent";
		let _trampoline12 = function(arg0, arg1, arg2, arg3) {
			var ptr0 = arg1 >>> 0 >>> 0;
			var len0 = arg2 >>> 0;
			var buffer0 = memory0.buffer;
			if (ptr0 + len0 * 1 > buffer0.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
			var result0 = _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer0, ptr0, len0));
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "errorReport",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				_withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => errorReport(arg0, result0, arg3), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			task.resolve([ret]);
			task.exit();
		};
		_trampoline12.fnName = "mtp:core/host-callbacks@0.2.0#errorReport";
		let _trampoline13 = function(arg0) {
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "getArguments",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				ret = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => getArguments(), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			var vec1 = ret;
			var len1 = vec1.length;
			var result1 = realloc1(0, 0, 4, len1 * 8);
			result1 >>>= 0;
			if (result1 % 4 != 0) throw new WebAssemblyRuntimeError("realloc return: result not aligned");
			{
				let remaining = memory0.buffer.byteLength - result1;
				if (remaining < 0 || len1 > Math.floor(remaining / 8)) throw new WebAssemblyRuntimeError("realloc return: beyond end of memory");
			}
			if (result1 < 0 || len1 < 0 || len1 > 33554431 || result1 > memory0.buffer.byteLength || len1 > Math.floor((memory0.buffer.byteLength - result1) / 8)) throw new WebAssemblyRuntimeError("wasm trap: out of bounds memory access");
			for (let i = 0; i < len1; i++) {
				let e = vec1[i];
				let base = result1 + i * 8;
				var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, e, realloc1, memory0);
				var ptr0 = encodeRes.ptr;
				var len0 = encodeRes.len;
				dataView(_jcoDataViewCacheContext, memory0).setUint32(base + 4, len0, !0);
				dataView(_jcoDataViewCacheContext, memory0).setUint32(base + 0, ptr0, !0);
			}
			dataView(_jcoDataViewCacheContext, memory0).setUint32((arg0 >>> 0) + 4, len1, !0);
			dataView(_jcoDataViewCacheContext, memory0).setUint32((arg0 >>> 0) + 0, result1, !0);
			task.resolve([ret]);
			task.exit();
		};
		_trampoline13.fnName = "wasi:cli/environment@0.2.2#getArguments";
		let handleTable0 = [T_FLAG, 0];
		handleTable0._createdReps = new Set();
		handleTable0._componentIdx = 0;
		handleTable0._resourceKind = "host-defined resource";
		handleTable0._resourcePeers = handleTable1._resourcePeers ??= [handleTable1];
		handleTable0._resourcePeers.push(handleTable0);
		let captureTable0 = new Map();
		let captureCnt0 = 0;
		STORE_TRAP.resourceTables.push({
			handles: handleTable0,
			captures: captureTable0
		});
		HANDLE_TABLES[0] = handleTable0;
		let _trampoline14 = function(arg0, arg1) {
			var handle1 = arg0;
			var rep2 = rscTableGet(_jcoResourceTableGetContext, handleTable0, handle1).rep;
			var rsc0 = captureTable0.get(rep2);
			if (!rsc0) {
				rsc0 = Object.create(Error$1.prototype);
				Object.defineProperty(rsc0, symbolRscHandle, {
					writable: !0,
					value: handle1
				});
				Object.defineProperty(rsc0, symbolRscRep, {
					writable: !0,
					value: rep2
				});
			}
			_jcoCurrentBorrowContext.borrows.push(rsc0);
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "filesystemErrorCode",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				ret = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => filesystemErrorCode(rsc0), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			for (let entry of _jcoCurrentBorrowContext.borrows) {
				let rsc = entry.rsc ?? entry;
				entry.drop && rsc[symbolRscHandle] && entry.drop(rsc[symbolRscHandle]);
				rsc[symbolRscHandle] = void 0;
			}
			_jcoCurrentBorrowContext.borrows = [];
			var variant4 = ret;
			if (variant4 == null) dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 0, !0);
			else {
				let e = variant4;
				dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 1, !0);
				var val3 = e;
				let enum3;
				switch (val3) {
					case "access":
						enum3 = 0;
						break;
					case "would-block":
						enum3 = 1;
						break;
					case "already":
						enum3 = 2;
						break;
					case "bad-descriptor":
						enum3 = 3;
						break;
					case "busy":
						enum3 = 4;
						break;
					case "deadlock":
						enum3 = 5;
						break;
					case "quota":
						enum3 = 6;
						break;
					case "exist":
						enum3 = 7;
						break;
					case "file-too-large":
						enum3 = 8;
						break;
					case "illegal-byte-sequence":
						enum3 = 9;
						break;
					case "in-progress":
						enum3 = 10;
						break;
					case "interrupted":
						enum3 = 11;
						break;
					case "invalid":
						enum3 = 12;
						break;
					case "io":
						enum3 = 13;
						break;
					case "is-directory":
						enum3 = 14;
						break;
					case "loop":
						enum3 = 15;
						break;
					case "too-many-links":
						enum3 = 16;
						break;
					case "message-size":
						enum3 = 17;
						break;
					case "name-too-long":
						enum3 = 18;
						break;
					case "no-device":
						enum3 = 19;
						break;
					case "no-entry":
						enum3 = 20;
						break;
					case "no-lock":
						enum3 = 21;
						break;
					case "insufficient-memory":
						enum3 = 22;
						break;
					case "insufficient-space":
						enum3 = 23;
						break;
					case "not-directory":
						enum3 = 24;
						break;
					case "not-empty":
						enum3 = 25;
						break;
					case "not-recoverable":
						enum3 = 26;
						break;
					case "unsupported":
						enum3 = 27;
						break;
					case "no-tty":
						enum3 = 28;
						break;
					case "no-such-device":
						enum3 = 29;
						break;
					case "overflow":
						enum3 = 30;
						break;
					case "not-permitted":
						enum3 = 31;
						break;
					case "pipe":
						enum3 = 32;
						break;
					case "read-only":
						enum3 = 33;
						break;
					case "invalid-seek":
						enum3 = 34;
						break;
					case "text-file-busy":
						enum3 = 35;
						break;
					case "cross-device":
						enum3 = 36;
						break;
					default:
						e instanceof Error && console.error(e);
						throw TypeError(`"${val3}" is not one of the cases of error-code`);
				}
				dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 1, enum3, !0);
			}
			task.resolve([ret]);
			task.exit();
		};
		_trampoline14.fnName = "wasi:filesystem/types@0.2.2#filesystemErrorCode";
		let handleTable4 = [T_FLAG, 0];
		handleTable4._createdReps = new Set();
		handleTable4._componentIdx = 0;
		handleTable4._resourceKind = "host-defined resource";
		handleTable4._resourcePeers = handleTable0._resourcePeers ??= [handleTable0];
		handleTable4._resourcePeers.push(handleTable4);
		let captureTable4 = new Map();
		let captureCnt4 = 0;
		STORE_TRAP.resourceTables.push({
			handles: handleTable4,
			captures: captureTable4
		});
		HANDLE_TABLES[4] = handleTable4;
		let _trampoline15 = function(arg0, arg1, arg2) {
			var handle1 = arg0;
			var rep2 = rscTableGet(_jcoResourceTableGetContext, handleTable4, handle1).rep;
			var rsc0 = captureTable4.get(rep2);
			if (!rsc0) {
				rsc0 = Object.create(Descriptor.prototype);
				Object.defineProperty(rsc0, symbolRscHandle, {
					writable: !0,
					value: handle1
				});
				Object.defineProperty(rsc0, symbolRscRep, {
					writable: !0,
					value: rep2
				});
			}
			_jcoCurrentBorrowContext.borrows.push(rsc0);
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "writeViaStream",
					callbackFnName: null,
					errHandling: "result-catch-handler",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				let hostRet3 = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => rsc0.writeViaStream(BigInt.asUintN(64, BigInt(arg1))), 0)
				});
				ret = typeof hostRet3 == "object" && hostRet3 && (hostRet3.tag === "ok" || hostRet3.tag === "err") ? hostRet3 : {
					tag: "ok",
					val: hostRet3
				};
			} catch (e) {
				if (getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(e)) throw e;
				ret = {
					tag: "err",
					val: getErrorPayload(hasOwnProperty, e)
				};
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			for (let entry of _jcoCurrentBorrowContext.borrows) {
				let rsc = entry.rsc ?? entry;
				entry.drop && rsc[symbolRscHandle] && entry.drop(rsc[symbolRscHandle]);
				rsc[symbolRscHandle] = void 0;
			}
			_jcoCurrentBorrowContext.borrows = [];
			var variant6 = ret;
			switch (variant6.tag) {
				case "ok": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg2 >>> 0) + 0, 0, !0);
					if (!(e instanceof OutputStream)) throw TypeError("Resource error: Not a valid \"OutputStream\" resource.");
					var handle4 = e[symbolRscHandle];
					if (!handle4) {
						let rep = (e[symbolRscRep] ?? ++captureCnt1) >>> 0;
						captureTable1.set(rep, e);
						handle4 = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable1, rep);
					}
					dataView(_jcoDataViewCacheContext, memory0).setInt32((arg2 >>> 0) + 4, handle4, !0);
					break;
				}
				case "err": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg2 >>> 0) + 0, 1, !0);
					var val5 = e;
					let enum5;
					switch (val5) {
						case "access":
							enum5 = 0;
							break;
						case "would-block":
							enum5 = 1;
							break;
						case "already":
							enum5 = 2;
							break;
						case "bad-descriptor":
							enum5 = 3;
							break;
						case "busy":
							enum5 = 4;
							break;
						case "deadlock":
							enum5 = 5;
							break;
						case "quota":
							enum5 = 6;
							break;
						case "exist":
							enum5 = 7;
							break;
						case "file-too-large":
							enum5 = 8;
							break;
						case "illegal-byte-sequence":
							enum5 = 9;
							break;
						case "in-progress":
							enum5 = 10;
							break;
						case "interrupted":
							enum5 = 11;
							break;
						case "invalid":
							enum5 = 12;
							break;
						case "io":
							enum5 = 13;
							break;
						case "is-directory":
							enum5 = 14;
							break;
						case "loop":
							enum5 = 15;
							break;
						case "too-many-links":
							enum5 = 16;
							break;
						case "message-size":
							enum5 = 17;
							break;
						case "name-too-long":
							enum5 = 18;
							break;
						case "no-device":
							enum5 = 19;
							break;
						case "no-entry":
							enum5 = 20;
							break;
						case "no-lock":
							enum5 = 21;
							break;
						case "insufficient-memory":
							enum5 = 22;
							break;
						case "insufficient-space":
							enum5 = 23;
							break;
						case "not-directory":
							enum5 = 24;
							break;
						case "not-empty":
							enum5 = 25;
							break;
						case "not-recoverable":
							enum5 = 26;
							break;
						case "unsupported":
							enum5 = 27;
							break;
						case "no-tty":
							enum5 = 28;
							break;
						case "no-such-device":
							enum5 = 29;
							break;
						case "overflow":
							enum5 = 30;
							break;
						case "not-permitted":
							enum5 = 31;
							break;
						case "pipe":
							enum5 = 32;
							break;
						case "read-only":
							enum5 = 33;
							break;
						case "invalid-seek":
							enum5 = 34;
							break;
						case "text-file-busy":
							enum5 = 35;
							break;
						case "cross-device":
							enum5 = 36;
							break;
						default:
							e instanceof Error && console.error(e);
							throw TypeError(`"${val5}" is not one of the cases of error-code`);
					}
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg2 >>> 0) + 4, enum5, !0);
					break;
				}
				default: throw TypeError("invalid variant specified for result");
			}
			task.resolve([ret]);
			task.exit();
		};
		_trampoline15.fnName = "wasi:filesystem/types@0.2.2#writeViaStream";
		let _trampoline16 = function(arg0, arg1) {
			var handle1 = arg0;
			var rep2 = rscTableGet(_jcoResourceTableGetContext, handleTable4, handle1).rep;
			var rsc0 = captureTable4.get(rep2);
			if (!rsc0) {
				rsc0 = Object.create(Descriptor.prototype);
				Object.defineProperty(rsc0, symbolRscHandle, {
					writable: !0,
					value: handle1
				});
				Object.defineProperty(rsc0, symbolRscRep, {
					writable: !0,
					value: rep2
				});
			}
			_jcoCurrentBorrowContext.borrows.push(rsc0);
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "appendViaStream",
					callbackFnName: null,
					errHandling: "result-catch-handler",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				let hostRet3 = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => rsc0.appendViaStream(), 0)
				});
				ret = typeof hostRet3 == "object" && hostRet3 && (hostRet3.tag === "ok" || hostRet3.tag === "err") ? hostRet3 : {
					tag: "ok",
					val: hostRet3
				};
			} catch (e) {
				if (getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(e)) throw e;
				ret = {
					tag: "err",
					val: getErrorPayload(hasOwnProperty, e)
				};
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			for (let entry of _jcoCurrentBorrowContext.borrows) {
				let rsc = entry.rsc ?? entry;
				entry.drop && rsc[symbolRscHandle] && entry.drop(rsc[symbolRscHandle]);
				rsc[symbolRscHandle] = void 0;
			}
			_jcoCurrentBorrowContext.borrows = [];
			var variant6 = ret;
			switch (variant6.tag) {
				case "ok": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 0, !0);
					if (!(e instanceof OutputStream)) throw TypeError("Resource error: Not a valid \"OutputStream\" resource.");
					var handle4 = e[symbolRscHandle];
					if (!handle4) {
						let rep = (e[symbolRscRep] ?? ++captureCnt1) >>> 0;
						captureTable1.set(rep, e);
						handle4 = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable1, rep);
					}
					dataView(_jcoDataViewCacheContext, memory0).setInt32((arg1 >>> 0) + 4, handle4, !0);
					break;
				}
				case "err": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 1, !0);
					var val5 = e;
					let enum5;
					switch (val5) {
						case "access":
							enum5 = 0;
							break;
						case "would-block":
							enum5 = 1;
							break;
						case "already":
							enum5 = 2;
							break;
						case "bad-descriptor":
							enum5 = 3;
							break;
						case "busy":
							enum5 = 4;
							break;
						case "deadlock":
							enum5 = 5;
							break;
						case "quota":
							enum5 = 6;
							break;
						case "exist":
							enum5 = 7;
							break;
						case "file-too-large":
							enum5 = 8;
							break;
						case "illegal-byte-sequence":
							enum5 = 9;
							break;
						case "in-progress":
							enum5 = 10;
							break;
						case "interrupted":
							enum5 = 11;
							break;
						case "invalid":
							enum5 = 12;
							break;
						case "io":
							enum5 = 13;
							break;
						case "is-directory":
							enum5 = 14;
							break;
						case "loop":
							enum5 = 15;
							break;
						case "too-many-links":
							enum5 = 16;
							break;
						case "message-size":
							enum5 = 17;
							break;
						case "name-too-long":
							enum5 = 18;
							break;
						case "no-device":
							enum5 = 19;
							break;
						case "no-entry":
							enum5 = 20;
							break;
						case "no-lock":
							enum5 = 21;
							break;
						case "insufficient-memory":
							enum5 = 22;
							break;
						case "insufficient-space":
							enum5 = 23;
							break;
						case "not-directory":
							enum5 = 24;
							break;
						case "not-empty":
							enum5 = 25;
							break;
						case "not-recoverable":
							enum5 = 26;
							break;
						case "unsupported":
							enum5 = 27;
							break;
						case "no-tty":
							enum5 = 28;
							break;
						case "no-such-device":
							enum5 = 29;
							break;
						case "overflow":
							enum5 = 30;
							break;
						case "not-permitted":
							enum5 = 31;
							break;
						case "pipe":
							enum5 = 32;
							break;
						case "read-only":
							enum5 = 33;
							break;
						case "invalid-seek":
							enum5 = 34;
							break;
						case "text-file-busy":
							enum5 = 35;
							break;
						case "cross-device":
							enum5 = 36;
							break;
						default:
							e instanceof Error && console.error(e);
							throw TypeError(`"${val5}" is not one of the cases of error-code`);
					}
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 4, enum5, !0);
					break;
				}
				default: throw TypeError("invalid variant specified for result");
			}
			task.resolve([ret]);
			task.exit();
		};
		_trampoline16.fnName = "wasi:filesystem/types@0.2.2#appendViaStream";
		let _trampoline17 = function(arg0, arg1) {
			var handle1 = arg0;
			var rep2 = rscTableGet(_jcoResourceTableGetContext, handleTable4, handle1).rep;
			var rsc0 = captureTable4.get(rep2);
			if (!rsc0) {
				rsc0 = Object.create(Descriptor.prototype);
				Object.defineProperty(rsc0, symbolRscHandle, {
					writable: !0,
					value: handle1
				});
				Object.defineProperty(rsc0, symbolRscRep, {
					writable: !0,
					value: rep2
				});
			}
			_jcoCurrentBorrowContext.borrows.push(rsc0);
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "getType",
					callbackFnName: null,
					errHandling: "result-catch-handler",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				let hostRet3 = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => rsc0.getType(), 0)
				});
				ret = typeof hostRet3 == "object" && hostRet3 && (hostRet3.tag === "ok" || hostRet3.tag === "err") ? hostRet3 : {
					tag: "ok",
					val: hostRet3
				};
			} catch (e) {
				if (getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(e)) throw e;
				ret = {
					tag: "err",
					val: getErrorPayload(hasOwnProperty, e)
				};
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			for (let entry of _jcoCurrentBorrowContext.borrows) {
				let rsc = entry.rsc ?? entry;
				entry.drop && rsc[symbolRscHandle] && entry.drop(rsc[symbolRscHandle]);
				rsc[symbolRscHandle] = void 0;
			}
			_jcoCurrentBorrowContext.borrows = [];
			var variant6 = ret;
			switch (variant6.tag) {
				case "ok": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 0, !0);
					var val4 = e;
					let enum4;
					switch (val4) {
						case "unknown":
							enum4 = 0;
							break;
						case "block-device":
							enum4 = 1;
							break;
						case "character-device":
							enum4 = 2;
							break;
						case "directory":
							enum4 = 3;
							break;
						case "fifo":
							enum4 = 4;
							break;
						case "symbolic-link":
							enum4 = 5;
							break;
						case "regular-file":
							enum4 = 6;
							break;
						case "socket":
							enum4 = 7;
							break;
						default:
							e instanceof Error && console.error(e);
							throw TypeError(`"${val4}" is not one of the cases of descriptor-type`);
					}
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 1, enum4, !0);
					break;
				}
				case "err": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 1, !0);
					var val5 = e;
					let enum5;
					switch (val5) {
						case "access":
							enum5 = 0;
							break;
						case "would-block":
							enum5 = 1;
							break;
						case "already":
							enum5 = 2;
							break;
						case "bad-descriptor":
							enum5 = 3;
							break;
						case "busy":
							enum5 = 4;
							break;
						case "deadlock":
							enum5 = 5;
							break;
						case "quota":
							enum5 = 6;
							break;
						case "exist":
							enum5 = 7;
							break;
						case "file-too-large":
							enum5 = 8;
							break;
						case "illegal-byte-sequence":
							enum5 = 9;
							break;
						case "in-progress":
							enum5 = 10;
							break;
						case "interrupted":
							enum5 = 11;
							break;
						case "invalid":
							enum5 = 12;
							break;
						case "io":
							enum5 = 13;
							break;
						case "is-directory":
							enum5 = 14;
							break;
						case "loop":
							enum5 = 15;
							break;
						case "too-many-links":
							enum5 = 16;
							break;
						case "message-size":
							enum5 = 17;
							break;
						case "name-too-long":
							enum5 = 18;
							break;
						case "no-device":
							enum5 = 19;
							break;
						case "no-entry":
							enum5 = 20;
							break;
						case "no-lock":
							enum5 = 21;
							break;
						case "insufficient-memory":
							enum5 = 22;
							break;
						case "insufficient-space":
							enum5 = 23;
							break;
						case "not-directory":
							enum5 = 24;
							break;
						case "not-empty":
							enum5 = 25;
							break;
						case "not-recoverable":
							enum5 = 26;
							break;
						case "unsupported":
							enum5 = 27;
							break;
						case "no-tty":
							enum5 = 28;
							break;
						case "no-such-device":
							enum5 = 29;
							break;
						case "overflow":
							enum5 = 30;
							break;
						case "not-permitted":
							enum5 = 31;
							break;
						case "pipe":
							enum5 = 32;
							break;
						case "read-only":
							enum5 = 33;
							break;
						case "invalid-seek":
							enum5 = 34;
							break;
						case "text-file-busy":
							enum5 = 35;
							break;
						case "cross-device":
							enum5 = 36;
							break;
						default:
							e instanceof Error && console.error(e);
							throw TypeError(`"${val5}" is not one of the cases of error-code`);
					}
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 1, enum5, !0);
					break;
				}
				default: throw TypeError("invalid variant specified for result");
			}
			task.resolve([ret]);
			task.exit();
		};
		_trampoline17.fnName = "wasi:filesystem/types@0.2.2#getType";
		let _trampoline18 = function(arg0, arg1) {
			var handle1 = arg0;
			var rep2 = rscTableGet(_jcoResourceTableGetContext, handleTable4, handle1).rep;
			var rsc0 = captureTable4.get(rep2);
			if (!rsc0) {
				rsc0 = Object.create(Descriptor.prototype);
				Object.defineProperty(rsc0, symbolRscHandle, {
					writable: !0,
					value: handle1
				});
				Object.defineProperty(rsc0, symbolRscRep, {
					writable: !0,
					value: rep2
				});
			}
			_jcoCurrentBorrowContext.borrows.push(rsc0);
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "stat",
					callbackFnName: null,
					errHandling: "result-catch-handler",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				let hostRet3 = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => rsc0.stat(), 0)
				});
				ret = typeof hostRet3 == "object" && hostRet3 && (hostRet3.tag === "ok" || hostRet3.tag === "err") ? hostRet3 : {
					tag: "ok",
					val: hostRet3
				};
			} catch (e) {
				if (getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(e)) throw e;
				ret = {
					tag: "err",
					val: getErrorPayload(hasOwnProperty, e)
				};
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			for (let entry of _jcoCurrentBorrowContext.borrows) {
				let rsc = entry.rsc ?? entry;
				entry.drop && rsc[symbolRscHandle] && entry.drop(rsc[symbolRscHandle]);
				rsc[symbolRscHandle] = void 0;
			}
			_jcoCurrentBorrowContext.borrows = [];
			var variant13 = ret;
			switch (variant13.tag) {
				case "ok": {
					let e = variant13.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 0, !0);
					var { type: v4_0, linkCount: v4_1, size: v4_2, dataAccessTimestamp: v4_3, dataModificationTimestamp: v4_4, statusChangeTimestamp: v4_5 } = e;
					var val5 = v4_0;
					let enum5;
					switch (val5) {
						case "unknown":
							enum5 = 0;
							break;
						case "block-device":
							enum5 = 1;
							break;
						case "character-device":
							enum5 = 2;
							break;
						case "directory":
							enum5 = 3;
							break;
						case "fifo":
							enum5 = 4;
							break;
						case "symbolic-link":
							enum5 = 5;
							break;
						case "regular-file":
							enum5 = 6;
							break;
						case "socket":
							enum5 = 7;
							break;
						default:
							v4_0 instanceof Error && console.error(v4_0);
							throw TypeError(`"${val5}" is not one of the cases of descriptor-type`);
					}
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 8, enum5, !0);
					dataView(_jcoDataViewCacheContext, memory0).setBigInt64((arg1 >>> 0) + 16, toUint64(_jcoStrictNumericContext, v4_1), !0);
					dataView(_jcoDataViewCacheContext, memory0).setBigInt64((arg1 >>> 0) + 24, toUint64(_jcoStrictNumericContext, v4_2), !0);
					var variant7 = v4_3;
					if (variant7 == null) dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 32, 0, !0);
					else {
						let e = variant7;
						dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 32, 1, !0);
						var { seconds: v6_0, nanoseconds: v6_1 } = e;
						dataView(_jcoDataViewCacheContext, memory0).setBigInt64((arg1 >>> 0) + 40, toUint64(_jcoStrictNumericContext, v6_0), !0);
						dataView(_jcoDataViewCacheContext, memory0).setInt32((arg1 >>> 0) + 48, toUint32(_jcoStrictNumericContext, v6_1), !0);
					}
					var variant9 = v4_4;
					if (variant9 == null) dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 56, 0, !0);
					else {
						let e = variant9;
						dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 56, 1, !0);
						var { seconds: v8_0, nanoseconds: v8_1 } = e;
						dataView(_jcoDataViewCacheContext, memory0).setBigInt64((arg1 >>> 0) + 64, toUint64(_jcoStrictNumericContext, v8_0), !0);
						dataView(_jcoDataViewCacheContext, memory0).setInt32((arg1 >>> 0) + 72, toUint32(_jcoStrictNumericContext, v8_1), !0);
					}
					var variant11 = v4_5;
					if (variant11 == null) dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 80, 0, !0);
					else {
						let e = variant11;
						dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 80, 1, !0);
						var { seconds: v10_0, nanoseconds: v10_1 } = e;
						dataView(_jcoDataViewCacheContext, memory0).setBigInt64((arg1 >>> 0) + 88, toUint64(_jcoStrictNumericContext, v10_0), !0);
						dataView(_jcoDataViewCacheContext, memory0).setInt32((arg1 >>> 0) + 96, toUint32(_jcoStrictNumericContext, v10_1), !0);
					}
					break;
				}
				case "err": {
					let e = variant13.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 1, !0);
					var val12 = e;
					let enum12;
					switch (val12) {
						case "access":
							enum12 = 0;
							break;
						case "would-block":
							enum12 = 1;
							break;
						case "already":
							enum12 = 2;
							break;
						case "bad-descriptor":
							enum12 = 3;
							break;
						case "busy":
							enum12 = 4;
							break;
						case "deadlock":
							enum12 = 5;
							break;
						case "quota":
							enum12 = 6;
							break;
						case "exist":
							enum12 = 7;
							break;
						case "file-too-large":
							enum12 = 8;
							break;
						case "illegal-byte-sequence":
							enum12 = 9;
							break;
						case "in-progress":
							enum12 = 10;
							break;
						case "interrupted":
							enum12 = 11;
							break;
						case "invalid":
							enum12 = 12;
							break;
						case "io":
							enum12 = 13;
							break;
						case "is-directory":
							enum12 = 14;
							break;
						case "loop":
							enum12 = 15;
							break;
						case "too-many-links":
							enum12 = 16;
							break;
						case "message-size":
							enum12 = 17;
							break;
						case "name-too-long":
							enum12 = 18;
							break;
						case "no-device":
							enum12 = 19;
							break;
						case "no-entry":
							enum12 = 20;
							break;
						case "no-lock":
							enum12 = 21;
							break;
						case "insufficient-memory":
							enum12 = 22;
							break;
						case "insufficient-space":
							enum12 = 23;
							break;
						case "not-directory":
							enum12 = 24;
							break;
						case "not-empty":
							enum12 = 25;
							break;
						case "not-recoverable":
							enum12 = 26;
							break;
						case "unsupported":
							enum12 = 27;
							break;
						case "no-tty":
							enum12 = 28;
							break;
						case "no-such-device":
							enum12 = 29;
							break;
						case "overflow":
							enum12 = 30;
							break;
						case "not-permitted":
							enum12 = 31;
							break;
						case "pipe":
							enum12 = 32;
							break;
						case "read-only":
							enum12 = 33;
							break;
						case "invalid-seek":
							enum12 = 34;
							break;
						case "text-file-busy":
							enum12 = 35;
							break;
						case "cross-device":
							enum12 = 36;
							break;
						default:
							e instanceof Error && console.error(e);
							throw TypeError(`"${val12}" is not one of the cases of error-code`);
					}
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 8, enum12, !0);
					break;
				}
				default: throw TypeError("invalid variant specified for result");
			}
			task.resolve([ret]);
			task.exit();
		};
		_trampoline18.fnName = "wasi:filesystem/types@0.2.2#stat";
		let _trampoline19 = function(arg0, arg1) {
			var handle1 = arg0;
			var rep2 = rscTableGet(_jcoResourceTableGetContext, handleTable1, handle1).rep;
			var rsc0 = captureTable1.get(rep2);
			if (!rsc0) {
				rsc0 = Object.create(OutputStream.prototype);
				Object.defineProperty(rsc0, symbolRscHandle, {
					writable: !0,
					value: handle1
				});
				Object.defineProperty(rsc0, symbolRscRep, {
					writable: !0,
					value: rep2
				});
			}
			_jcoCurrentBorrowContext.borrows.push(rsc0);
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "checkWrite",
					callbackFnName: null,
					errHandling: "result-catch-handler",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				let hostRet3 = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => rsc0.checkWrite(), 0)
				});
				ret = typeof hostRet3 == "object" && hostRet3 && (hostRet3.tag === "ok" || hostRet3.tag === "err") ? hostRet3 : {
					tag: "ok",
					val: hostRet3
				};
			} catch (e) {
				if (getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(e)) throw e;
				ret = {
					tag: "err",
					val: getErrorPayload(hasOwnProperty, e)
				};
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			for (let entry of _jcoCurrentBorrowContext.borrows) {
				let rsc = entry.rsc ?? entry;
				entry.drop && rsc[symbolRscHandle] && entry.drop(rsc[symbolRscHandle]);
				rsc[symbolRscHandle] = void 0;
			}
			_jcoCurrentBorrowContext.borrows = [];
			var variant6 = ret;
			switch (variant6.tag) {
				case "ok": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 0, !0);
					dataView(_jcoDataViewCacheContext, memory0).setBigInt64((arg1 >>> 0) + 8, toUint64(_jcoStrictNumericContext, e), !0);
					break;
				}
				case "err": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 1, !0);
					var variant5 = e;
					switch (variant5.tag) {
						case "last-operation-failed": {
							let e = variant5.val;
							dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 8, 0, !0);
							if (!(e instanceof Error$1)) throw TypeError("Resource error: Not a valid \"Error\" resource.");
							var handle4 = e[symbolRscHandle];
							if (!handle4) {
								let rep = (e[symbolRscRep] ?? ++captureCnt0) >>> 0;
								captureTable0.set(rep, e);
								handle4 = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable0, rep);
							}
							dataView(_jcoDataViewCacheContext, memory0).setInt32((arg1 >>> 0) + 12, handle4, !0);
							break;
						}
						case "closed":
							dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 8, 1, !0);
							break;
						default: throw TypeError(`invalid variant tag value \`${JSON.stringify(variant5.tag)}\` (received \`${variant5}\`) specified for \`StreamError\``);
					}
					break;
				}
				default: throw TypeError("invalid variant specified for result");
			}
			task.resolve([ret]);
			task.exit();
		};
		_trampoline19.fnName = "wasi:io/streams@0.2.2#checkWrite";
		let _trampoline20 = function(arg0, arg1, arg2, arg3) {
			var handle1 = arg0;
			var rep2 = rscTableGet(_jcoResourceTableGetContext, handleTable1, handle1).rep;
			var rsc0 = captureTable1.get(rep2);
			if (!rsc0) {
				rsc0 = Object.create(OutputStream.prototype);
				Object.defineProperty(rsc0, symbolRscHandle, {
					writable: !0,
					value: handle1
				});
				Object.defineProperty(rsc0, symbolRscRep, {
					writable: !0,
					value: rep2
				});
			}
			_jcoCurrentBorrowContext.borrows.push(rsc0);
			var ptr3 = arg1 >>> 0 >>> 0;
			var len3 = arg2;
			if (ptr3 < 0 || len3 < 0 || len3 > 268435455 || ptr3 > memory0.buffer.byteLength || len3 > Math.floor((memory0.buffer.byteLength - ptr3) / 1)) throw new WebAssemblyRuntimeError("wasm trap: out of bounds memory access");
			if (ptr3 % 1 != 0) throw TypeError(`list pointer [${ptr3}] is not aligned to 1`);
			var result3 = new Uint8Array(memory0.buffer, ptr3, len3).slice();
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "write",
					callbackFnName: null,
					errHandling: "result-catch-handler",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				let hostRet4 = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => rsc0.write(result3), 0)
				});
				ret = typeof hostRet4 == "object" && hostRet4 && (hostRet4.tag === "ok" || hostRet4.tag === "err") ? hostRet4 : {
					tag: "ok",
					val: hostRet4
				};
			} catch (e) {
				if (getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(e)) throw e;
				ret = {
					tag: "err",
					val: getErrorPayload(hasOwnProperty, e)
				};
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			for (let entry of _jcoCurrentBorrowContext.borrows) {
				let rsc = entry.rsc ?? entry;
				entry.drop && rsc[symbolRscHandle] && entry.drop(rsc[symbolRscHandle]);
				rsc[symbolRscHandle] = void 0;
			}
			_jcoCurrentBorrowContext.borrows = [];
			var variant7 = ret;
			switch (variant7.tag) {
				case "ok":
					variant7.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg3 >>> 0) + 0, 0, !0);
					break;
				case "err": {
					let e = variant7.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg3 >>> 0) + 0, 1, !0);
					var variant6 = e;
					switch (variant6.tag) {
						case "last-operation-failed": {
							let e = variant6.val;
							dataView(_jcoDataViewCacheContext, memory0).setInt8((arg3 >>> 0) + 4, 0, !0);
							if (!(e instanceof Error$1)) throw TypeError("Resource error: Not a valid \"Error\" resource.");
							var handle5 = e[symbolRscHandle];
							if (!handle5) {
								let rep = (e[symbolRscRep] ?? ++captureCnt0) >>> 0;
								captureTable0.set(rep, e);
								handle5 = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable0, rep);
							}
							dataView(_jcoDataViewCacheContext, memory0).setInt32((arg3 >>> 0) + 8, handle5, !0);
							break;
						}
						case "closed":
							dataView(_jcoDataViewCacheContext, memory0).setInt8((arg3 >>> 0) + 4, 1, !0);
							break;
						default: throw TypeError(`invalid variant tag value \`${JSON.stringify(variant6.tag)}\` (received \`${variant6}\`) specified for \`StreamError\``);
					}
					break;
				}
				default: throw TypeError("invalid variant specified for result");
			}
			task.resolve([ret]);
			task.exit();
		};
		_trampoline20.fnName = "wasi:io/streams@0.2.2#write";
		let _trampoline21 = function(arg0, arg1) {
			var handle1 = arg0;
			var rep2 = rscTableGet(_jcoResourceTableGetContext, handleTable1, handle1).rep;
			var rsc0 = captureTable1.get(rep2);
			if (!rsc0) {
				rsc0 = Object.create(OutputStream.prototype);
				Object.defineProperty(rsc0, symbolRscHandle, {
					writable: !0,
					value: handle1
				});
				Object.defineProperty(rsc0, symbolRscRep, {
					writable: !0,
					value: rep2
				});
			}
			_jcoCurrentBorrowContext.borrows.push(rsc0);
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "blockingFlush",
					callbackFnName: null,
					errHandling: "result-catch-handler",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				let hostRet3 = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => rsc0.blockingFlush(), 0)
				});
				ret = typeof hostRet3 == "object" && hostRet3 && (hostRet3.tag === "ok" || hostRet3.tag === "err") ? hostRet3 : {
					tag: "ok",
					val: hostRet3
				};
			} catch (e) {
				if (getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(e)) throw e;
				ret = {
					tag: "err",
					val: getErrorPayload(hasOwnProperty, e)
				};
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			for (let entry of _jcoCurrentBorrowContext.borrows) {
				let rsc = entry.rsc ?? entry;
				entry.drop && rsc[symbolRscHandle] && entry.drop(rsc[symbolRscHandle]);
				rsc[symbolRscHandle] = void 0;
			}
			_jcoCurrentBorrowContext.borrows = [];
			var variant6 = ret;
			switch (variant6.tag) {
				case "ok":
					variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 0, !0);
					break;
				case "err": {
					let e = variant6.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 0, 1, !0);
					var variant5 = e;
					switch (variant5.tag) {
						case "last-operation-failed": {
							let e = variant5.val;
							dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 4, 0, !0);
							if (!(e instanceof Error$1)) throw TypeError("Resource error: Not a valid \"Error\" resource.");
							var handle4 = e[symbolRscHandle];
							if (!handle4) {
								let rep = (e[symbolRscRep] ?? ++captureCnt0) >>> 0;
								captureTable0.set(rep, e);
								handle4 = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable0, rep);
							}
							dataView(_jcoDataViewCacheContext, memory0).setInt32((arg1 >>> 0) + 8, handle4, !0);
							break;
						}
						case "closed":
							dataView(_jcoDataViewCacheContext, memory0).setInt8((arg1 >>> 0) + 4, 1, !0);
							break;
						default: throw TypeError(`invalid variant tag value \`${JSON.stringify(variant5.tag)}\` (received \`${variant5}\`) specified for \`StreamError\``);
					}
					break;
				}
				default: throw TypeError("invalid variant specified for result");
			}
			task.resolve([ret]);
			task.exit();
		};
		_trampoline21.fnName = "wasi:io/streams@0.2.2#blockingFlush";
		let _trampoline22 = function(arg0, arg1, arg2, arg3) {
			var handle1 = arg0;
			var rep2 = rscTableGet(_jcoResourceTableGetContext, handleTable1, handle1).rep;
			var rsc0 = captureTable1.get(rep2);
			if (!rsc0) {
				rsc0 = Object.create(OutputStream.prototype);
				Object.defineProperty(rsc0, symbolRscHandle, {
					writable: !0,
					value: handle1
				});
				Object.defineProperty(rsc0, symbolRscRep, {
					writable: !0,
					value: rep2
				});
			}
			_jcoCurrentBorrowContext.borrows.push(rsc0);
			var ptr3 = arg1 >>> 0 >>> 0;
			var len3 = arg2;
			if (ptr3 < 0 || len3 < 0 || len3 > 268435455 || ptr3 > memory0.buffer.byteLength || len3 > Math.floor((memory0.buffer.byteLength - ptr3) / 1)) throw new WebAssemblyRuntimeError("wasm trap: out of bounds memory access");
			if (ptr3 % 1 != 0) throw TypeError(`list pointer [${ptr3}] is not aligned to 1`);
			var result3 = new Uint8Array(memory0.buffer, ptr3, len3).slice();
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "blockingWriteAndFlush",
					callbackFnName: null,
					errHandling: "result-catch-handler",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				let hostRet4 = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => rsc0.blockingWriteAndFlush(result3), 0)
				});
				ret = typeof hostRet4 == "object" && hostRet4 && (hostRet4.tag === "ok" || hostRet4.tag === "err") ? hostRet4 : {
					tag: "ok",
					val: hostRet4
				};
			} catch (e) {
				if (getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(e)) throw e;
				ret = {
					tag: "err",
					val: getErrorPayload(hasOwnProperty, e)
				};
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			for (let entry of _jcoCurrentBorrowContext.borrows) {
				let rsc = entry.rsc ?? entry;
				entry.drop && rsc[symbolRscHandle] && entry.drop(rsc[symbolRscHandle]);
				rsc[symbolRscHandle] = void 0;
			}
			_jcoCurrentBorrowContext.borrows = [];
			var variant7 = ret;
			switch (variant7.tag) {
				case "ok":
					variant7.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg3 >>> 0) + 0, 0, !0);
					break;
				case "err": {
					let e = variant7.val;
					dataView(_jcoDataViewCacheContext, memory0).setInt8((arg3 >>> 0) + 0, 1, !0);
					var variant6 = e;
					switch (variant6.tag) {
						case "last-operation-failed": {
							let e = variant6.val;
							dataView(_jcoDataViewCacheContext, memory0).setInt8((arg3 >>> 0) + 4, 0, !0);
							if (!(e instanceof Error$1)) throw TypeError("Resource error: Not a valid \"Error\" resource.");
							var handle5 = e[symbolRscHandle];
							if (!handle5) {
								let rep = (e[symbolRscRep] ?? ++captureCnt0) >>> 0;
								captureTable0.set(rep, e);
								handle5 = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable0, rep);
							}
							dataView(_jcoDataViewCacheContext, memory0).setInt32((arg3 >>> 0) + 8, handle5, !0);
							break;
						}
						case "closed":
							dataView(_jcoDataViewCacheContext, memory0).setInt8((arg3 >>> 0) + 4, 1, !0);
							break;
						default: throw TypeError(`invalid variant tag value \`${JSON.stringify(variant6.tag)}\` (received \`${variant6}\`) specified for \`StreamError\``);
					}
					break;
				}
				default: throw TypeError("invalid variant specified for result");
			}
			task.resolve([ret]);
			task.exit();
		};
		_trampoline22.fnName = "wasi:io/streams@0.2.2#blockingWriteAndFlush";
		let _trampoline23 = function(arg0) {
			let parentTask;
			let task;
			let threadID;
			let subtask;
			let createTask = () => {
				({task, threadID} = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
					componentIdx: -1,
					isAsync: !1,
					entryFnName: "getDirectories",
					callbackFnName: null,
					errHandling: "none",
					callingWasmExport: !1
				}));
			};
			taskCreation: {
				parentTask = getCurrentTask(_jcoTaskLookupContext, 0, _getGlobalCurrentThreadMeta(CURRENT_TASK_META, 0)?.taskID)?.task;
				if (!parentTask) {
					createTask();
					break taskCreation;
				}
				createTask();
				subtask = parentTask.getLatestSubtask();
				if (!subtask) throw Error(`Missing subtask (in parent task [${parentTask.id()}]) for host import, has the import been lowered? (ensure asyncImports are set properly)`);
				task.setParentSubtask(subtask);
			}
			task.enterSync();
			let ret;
			try {
				ret = _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
					componentIdx: task.componentIdx(),
					taskID: task.id(),
					threadID,
					fn: () => _trackHostOperation(_jcoComponentHostOperationContext, () => getDirectories(), 0)
				});
			} catch (err) {
				getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
				task.setErrored(err);
				task.reject(err);
				task.exit();
				throw err;
			}
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfInterrupted();
			var vec3 = ret;
			var len3 = vec3.length;
			var result3 = realloc1(0, 0, 4, len3 * 12);
			result3 >>>= 0;
			if (result3 % 4 != 0) throw new WebAssemblyRuntimeError("realloc return: result not aligned");
			{
				let remaining = memory0.buffer.byteLength - result3;
				if (remaining < 0 || len3 > Math.floor(remaining / 12)) throw new WebAssemblyRuntimeError("realloc return: beyond end of memory");
			}
			if (result3 < 0 || len3 < 0 || len3 > 22369621 || result3 > memory0.buffer.byteLength || len3 > Math.floor((memory0.buffer.byteLength - result3) / 12)) throw new WebAssemblyRuntimeError("wasm trap: out of bounds memory access");
			for (let i = 0; i < len3; i++) {
				let e = vec3[i];
				let base = result3 + i * 12;
				var [tuple0_0, tuple0_1] = e;
				if (!(tuple0_0 instanceof Descriptor)) throw TypeError("Resource error: Not a valid \"Descriptor\" resource.");
				var handle1 = tuple0_0[symbolRscHandle];
				if (!handle1) {
					let rep = (tuple0_0[symbolRscRep] ?? ++captureCnt4) >>> 0;
					captureTable4.set(rep, tuple0_0);
					handle1 = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable4, rep);
				}
				dataView(_jcoDataViewCacheContext, memory0).setInt32(base + 0, handle1, !0);
				var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, tuple0_1, realloc1, memory0);
				var ptr2 = encodeRes.ptr;
				var len2 = encodeRes.len;
				dataView(_jcoDataViewCacheContext, memory0).setUint32(base + 8, len2, !0);
				dataView(_jcoDataViewCacheContext, memory0).setUint32(base + 4, ptr2, !0);
			}
			dataView(_jcoDataViewCacheContext, memory0).setUint32((arg0 >>> 0) + 4, len3, !0);
			dataView(_jcoDataViewCacheContext, memory0).setUint32((arg0 >>> 0) + 0, result3, !0);
			task.resolve([ret]);
			task.exit();
		};
		_trampoline23.fnName = "wasi:filesystem/preopens@0.2.2#getDirectories";
		let exports3;
		let postReturn0;
		let postReturn1;
		let postReturn2;
		let postReturn3;
		let postReturn4;
		let postReturn5;
		let postReturn6;
		let handleTable3 = [T_FLAG, 0];
		handleTable3._createdReps = new Set();
		handleTable3._componentIdx = 0;
		handleTable3._resourceKind = "host-defined resource";
		handleTable3._resourcePeers = handleTable0._resourcePeers ??= [handleTable0];
		handleTable3._resourcePeers.push(handleTable3);
		let captureTable3 = new Map();
		STORE_TRAP.resourceTables.push({
			handles: handleTable3,
			captures: captureTable3
		});
		HANDLE_TABLES[3] = handleTable3;
		let bridge020Init;
		function init() {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020Init",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(5);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setLiftMemory(null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						let ret;
						try {
							bridge020Init();
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						task.resolve([ret]);
						task.exit();
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020LoadPlugin;
		function loadPlugin(arg0) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020LoadPlugin",
				callbackFnName: null,
				errHandling: "throw-result-err",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(25);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, arg0, realloc0, memory0);
						var ptr0 = encodeRes.ptr;
						var len0 = encodeRes.len;
						let ret;
						try {
							ret = bridge020LoadPlugin(ptr0, len0);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let variant2;
						switch (dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 0, !0)) {
							case 0:
								variant2 = {
									tag: "ok",
									val: dataView(_jcoDataViewCacheContext, memory0).getInt32((ret >>> 0) + 4, !0)
								};
								break;
							case 1:
								var ptr1 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 4, !0) >>> 0;
								var len1 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 8, !0) >>> 0;
								var buffer1 = memory0.buffer;
								if (ptr1 + len1 * 1 > buffer1.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
								variant2 = {
									tag: "err",
									val: _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer1, ptr1, len1))
								};
								break;
							default: throw TypeError("invalid variant discriminant for expected");
						}
						let retCopy = variant2;
						task.resolve([retCopy]);
						try {
							postReturn0(ret);
						} catch (err) {
							err = _postReturnTrap(_jcoComponentPostReturnTrapContext, 0, err);
							task.reject(err);
							throw err;
						}
						task.exit();
						if (typeof retCopy == "object" && retCopy.tag === "err") throw new ComponentError(retCopy.val);
						return retCopy.val;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020FreePlugin;
		function freePlugin(arg0) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020FreePlugin",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(5);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setLiftMemory(null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						let ret;
						try {
							bridge020FreePlugin(toInt32(_jcoStrictNumericContext, arg0));
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						task.resolve([ret]);
						task.exit();
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020SetPluginConfig;
		function setPluginConfig(arg0, arg1) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020SetPluginConfig",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(3);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, arg1, realloc0, memory0);
						var ptr0 = encodeRes.ptr;
						var len0 = encodeRes.len;
						let ret;
						try {
							ret = bridge020SetPluginConfig(toInt32(_jcoStrictNumericContext, arg0), ptr0, len0);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let taskResult1 = ret !== 0;
						task.resolve([taskResult1]);
						task.exit();
						return taskResult1;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020RegisterHostFunction;
		function registerHostFunction(arg0, arg1) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020RegisterHostFunction",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(5);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, arg0, realloc0, memory0);
						var ptr0 = encodeRes.ptr;
						var len0 = encodeRes.len;
						var variant2 = arg1;
						let variant2_0;
						let variant2_1;
						let variant2_2;
						if (variant2 == null) {
							variant2_0 = 0;
							variant2_1 = 0;
							variant2_2 = 0;
						} else {
							var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, variant2, realloc0, memory0);
							var ptr1 = encodeRes.ptr;
							var len1 = encodeRes.len;
							variant2_0 = 1;
							variant2_1 = ptr1;
							variant2_2 = len1;
						}
						let ret;
						try {
							bridge020RegisterHostFunction(ptr0, len0, variant2_0, variant2_1, variant2_2);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						task.resolve([ret]);
						task.exit();
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020RegisterEvent;
		function registerEvent(arg0, arg1) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020RegisterEvent",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(5);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, arg0, realloc0, memory0);
						var ptr0 = encodeRes.ptr;
						var len0 = encodeRes.len;
						var variant2 = arg1;
						let variant2_0;
						let variant2_1;
						let variant2_2;
						if (variant2 == null) {
							variant2_0 = 0;
							variant2_1 = 0;
							variant2_2 = 0;
						} else {
							var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, variant2, realloc0, memory0);
							var ptr1 = encodeRes.ptr;
							var len1 = encodeRes.len;
							variant2_0 = 1;
							variant2_1 = ptr1;
							variant2_2 = len1;
						}
						let ret;
						try {
							bridge020RegisterEvent(ptr0, len0, variant2_0, variant2_1, variant2_2);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						task.resolve([ret]);
						task.exit();
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020FireEvent;
		function fireEvent(arg0, arg1, arg2) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020FireEvent",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(28);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, arg1, realloc0, memory0);
						var ptr0 = encodeRes.ptr;
						var len0 = encodeRes.len;
						var vec3 = arg2;
						var len3 = vec3.length;
						var result3 = realloc0(0, 0, 4, len3 * 12);
						result3 >>>= 0;
						if (result3 % 4 != 0) throw new WebAssemblyRuntimeError("realloc return: result not aligned");
						{
							let remaining = memory0.buffer.byteLength - result3;
							if (remaining < 0 || len3 > Math.floor(remaining / 12)) throw new WebAssemblyRuntimeError("realloc return: beyond end of memory");
						}
						if (result3 < 0 || len3 < 0 || len3 > 22369621 || result3 > memory0.buffer.byteLength || len3 > Math.floor((memory0.buffer.byteLength - result3) / 12)) throw new WebAssemblyRuntimeError("wasm trap: out of bounds memory access");
						for (let i = 0; i < len3; i++) {
							let e = vec3[i];
							let base = result3 + i * 12;
							var variant2 = e;
							switch (variant2.tag) {
								case "int-val": {
									let e = variant2.val;
									dataView(_jcoDataViewCacheContext, memory0).setInt8(base + 0, 0, !0);
									dataView(_jcoDataViewCacheContext, memory0).setInt32(base + 4, toInt32(_jcoStrictNumericContext, e), !0);
									break;
								}
								case "float-val": {
									let e = variant2.val;
									dataView(_jcoDataViewCacheContext, memory0).setInt8(base + 0, 1, !0);
									dataView(_jcoDataViewCacheContext, memory0).setFloat32(base + 4, +e, !0);
									break;
								}
								case "str-val": {
									let e = variant2.val;
									dataView(_jcoDataViewCacheContext, memory0).setInt8(base + 0, 2, !0);
									var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, e, realloc0, memory0);
									var ptr1 = encodeRes.ptr;
									var len1 = encodeRes.len;
									dataView(_jcoDataViewCacheContext, memory0).setUint32(base + 8, len1, !0);
									dataView(_jcoDataViewCacheContext, memory0).setUint32(base + 4, ptr1, !0);
									break;
								}
								case "null-val":
									dataView(_jcoDataViewCacheContext, memory0).setInt8(base + 0, 3, !0);
									break;
								default: throw TypeError(`invalid variant tag value \`${JSON.stringify(variant2.tag)}\` (received \`${variant2}\`) specified for \`ArgValue\``);
							}
						}
						let ret;
						try {
							ret = bridge020FireEvent(toInt32(_jcoStrictNumericContext, arg0), ptr0, len0, result3, len3);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let variant5;
						switch (dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 0, !0)) {
							case 0:
								variant5 = {
									tag: "int-val",
									val: dataView(_jcoDataViewCacheContext, memory0).getInt32((ret >>> 0) + 4, !0)
								};
								break;
							case 1:
								variant5 = {
									tag: "float-val",
									val: dataView(_jcoDataViewCacheContext, memory0).getFloat32((ret >>> 0) + 4, !0)
								};
								break;
							case 2:
								var ptr4 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 4, !0) >>> 0;
								var len4 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 8, !0) >>> 0;
								var buffer4 = memory0.buffer;
								if (ptr4 + len4 * 1 > buffer4.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
								variant5 = {
									tag: "str-val",
									val: _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer4, ptr4, len4))
								};
								break;
							case 3:
								variant5 = { tag: "null-val" };
								break;
							default: throw TypeError("invalid variant discriminant for ArgValue");
						}
						let taskResult6 = {
							value: variant5,
							error: dataView(_jcoDataViewCacheContext, memory0).getInt32((ret >>> 0) + 12, !0)
						};
						task.resolve([taskResult6]);
						let retCopy = taskResult6;
						try {
							postReturn1(ret);
						} catch (err) {
							err = _postReturnTrap(_jcoComponentPostReturnTrapContext, 0, err);
							task.reject(err);
							throw err;
						}
						task.exit();
						return retCopy;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020CallFunction;
		function callFunction(arg0, arg1, arg2) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020CallFunction",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(28);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, arg1, realloc0, memory0);
						var ptr0 = encodeRes.ptr;
						var len0 = encodeRes.len;
						var vec3 = arg2;
						var len3 = vec3.length;
						var result3 = realloc0(0, 0, 4, len3 * 12);
						result3 >>>= 0;
						if (result3 % 4 != 0) throw new WebAssemblyRuntimeError("realloc return: result not aligned");
						{
							let remaining = memory0.buffer.byteLength - result3;
							if (remaining < 0 || len3 > Math.floor(remaining / 12)) throw new WebAssemblyRuntimeError("realloc return: beyond end of memory");
						}
						if (result3 < 0 || len3 < 0 || len3 > 22369621 || result3 > memory0.buffer.byteLength || len3 > Math.floor((memory0.buffer.byteLength - result3) / 12)) throw new WebAssemblyRuntimeError("wasm trap: out of bounds memory access");
						for (let i = 0; i < len3; i++) {
							let e = vec3[i];
							let base = result3 + i * 12;
							var variant2 = e;
							switch (variant2.tag) {
								case "int-val": {
									let e = variant2.val;
									dataView(_jcoDataViewCacheContext, memory0).setInt8(base + 0, 0, !0);
									dataView(_jcoDataViewCacheContext, memory0).setInt32(base + 4, toInt32(_jcoStrictNumericContext, e), !0);
									break;
								}
								case "float-val": {
									let e = variant2.val;
									dataView(_jcoDataViewCacheContext, memory0).setInt8(base + 0, 1, !0);
									dataView(_jcoDataViewCacheContext, memory0).setFloat32(base + 4, +e, !0);
									break;
								}
								case "str-val": {
									let e = variant2.val;
									dataView(_jcoDataViewCacheContext, memory0).setInt8(base + 0, 2, !0);
									var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, e, realloc0, memory0);
									var ptr1 = encodeRes.ptr;
									var len1 = encodeRes.len;
									dataView(_jcoDataViewCacheContext, memory0).setUint32(base + 8, len1, !0);
									dataView(_jcoDataViewCacheContext, memory0).setUint32(base + 4, ptr1, !0);
									break;
								}
								case "null-val":
									dataView(_jcoDataViewCacheContext, memory0).setInt8(base + 0, 3, !0);
									break;
								default: throw TypeError(`invalid variant tag value \`${JSON.stringify(variant2.tag)}\` (received \`${variant2}\`) specified for \`ArgValue\``);
							}
						}
						let ret;
						try {
							ret = bridge020CallFunction(toInt32(_jcoStrictNumericContext, arg0), ptr0, len0, result3, len3);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let variant5;
						switch (dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 0, !0)) {
							case 0:
								variant5 = {
									tag: "int-val",
									val: dataView(_jcoDataViewCacheContext, memory0).getInt32((ret >>> 0) + 4, !0)
								};
								break;
							case 1:
								variant5 = {
									tag: "float-val",
									val: dataView(_jcoDataViewCacheContext, memory0).getFloat32((ret >>> 0) + 4, !0)
								};
								break;
							case 2:
								var ptr4 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 4, !0) >>> 0;
								var len4 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 8, !0) >>> 0;
								var buffer4 = memory0.buffer;
								if (ptr4 + len4 * 1 > buffer4.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
								variant5 = {
									tag: "str-val",
									val: _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer4, ptr4, len4))
								};
								break;
							case 3:
								variant5 = { tag: "null-val" };
								break;
							default: throw TypeError("invalid variant discriminant for ArgValue");
						}
						let taskResult6 = {
							value: variant5,
							error: dataView(_jcoDataViewCacheContext, memory0).getInt32((ret >>> 0) + 12, !0)
						};
						task.resolve([taskResult6]);
						let retCopy = taskResult6;
						try {
							postReturn2(ret);
						} catch (err) {
							err = _postReturnTrap(_jcoComponentPostReturnTrapContext, 0, err);
							task.reject(err);
							throw err;
						}
						task.exit();
						return retCopy;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020SetTracing;
		function setTracing(arg0) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020SetTracing",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(5);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setLiftMemory(null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						let ret;
						try {
							bridge020SetTracing(+!!arg0);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						task.resolve([ret]);
						task.exit();
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020GetPluginName;
		function getPluginName(arg0) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020GetPluginName",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(29);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						let ret;
						try {
							ret = bridge020GetPluginName(toInt32(_jcoStrictNumericContext, arg0));
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let variant1;
						switch (dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 0, !0)) {
							case 0:
								variant1 = void 0;
								break;
							case 1:
								var ptr0 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 4, !0) >>> 0;
								var len0 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 8, !0) >>> 0;
								var buffer0 = memory0.buffer;
								if (ptr0 + len0 * 1 > buffer0.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
								variant1 = _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer0, ptr0, len0));
								break;
							default: throw TypeError("invalid variant discriminant for option");
						}
						task.resolve([variant1]);
						let retCopy = variant1;
						try {
							postReturn3(ret);
						} catch (err) {
							err = _postReturnTrap(_jcoComponentPostReturnTrapContext, 0, err);
							task.reject(err);
							throw err;
						}
						task.exit();
						return retCopy;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020GetConfigFields;
		function getConfigFields(arg0) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020GetConfigFields",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(29);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						let ret;
						try {
							ret = bridge020GetConfigFields(toInt32(_jcoStrictNumericContext, arg0));
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let variant1;
						switch (dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 0, !0)) {
							case 0:
								variant1 = void 0;
								break;
							case 1:
								var ptr0 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 4, !0) >>> 0;
								var len0 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 8, !0) >>> 0;
								var buffer0 = memory0.buffer;
								if (ptr0 + len0 * 1 > buffer0.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
								variant1 = _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer0, ptr0, len0));
								break;
							default: throw TypeError("invalid variant discriminant for option");
						}
						task.resolve([variant1]);
						let retCopy = variant1;
						try {
							postReturn4(ret);
						} catch (err) {
							err = _postReturnTrap(_jcoComponentPostReturnTrapContext, 0, err);
							task.reject(err);
							throw err;
						}
						task.exit();
						return retCopy;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020GetConfigValue;
		function getConfigValue(arg0, arg1) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020GetConfigValue",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(30);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, arg1, realloc0, memory0);
						var ptr0 = encodeRes.ptr;
						var len0 = encodeRes.len;
						let ret;
						try {
							ret = bridge020GetConfigValue(toInt32(_jcoStrictNumericContext, arg0), ptr0, len0);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let variant3;
						switch (dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 0, !0)) {
							case 0:
								variant3 = void 0;
								break;
							case 1: {
								let variant2;
								switch (dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 4, !0)) {
									case 0:
										variant2 = {
											tag: "bool-val",
											val: dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 8, !0) !== 0
										};
										break;
									case 1:
										variant2 = {
											tag: "int-val",
											val: dataView(_jcoDataViewCacheContext, memory0).getInt32((ret >>> 0) + 8, !0)
										};
										break;
									case 2:
										var ptr1 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 8, !0) >>> 0;
										var len1 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 12, !0) >>> 0;
										var buffer1 = memory0.buffer;
										if (ptr1 + len1 * 1 > buffer1.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
										variant2 = {
											tag: "str-val",
											val: _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer1, ptr1, len1))
										};
										break;
									default: throw TypeError("invalid variant discriminant for ConfigValue");
								}
								variant3 = variant2;
								break;
							}
							default: throw TypeError("invalid variant discriminant for option");
						}
						task.resolve([variant3]);
						let retCopy = variant3;
						try {
							postReturn5(ret);
						} catch (err) {
							err = _postReturnTrap(_jcoComponentPostReturnTrapContext, 0, err);
							task.reject(err);
							throw err;
						}
						task.exit();
						return retCopy;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020SetConfigValue;
		function setConfigValue(arg0, arg1, arg2) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020SetConfigValue",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(3);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, arg1, realloc0, memory0);
						var ptr0 = encodeRes.ptr;
						var len0 = encodeRes.len;
						var variant2 = arg2;
						let variant2_0;
						let variant2_1;
						let variant2_2;
						switch (variant2.tag) {
							case "bool-val": {
								let e = variant2.val;
								variant2_0 = 0;
								variant2_1 = +!!e;
								variant2_2 = 0;
								break;
							}
							case "int-val": {
								let e = variant2.val;
								variant2_0 = 1;
								variant2_1 = toInt32(_jcoStrictNumericContext, e) >>> 0;
								variant2_2 = 0;
								break;
							}
							case "str-val": {
								let e = variant2.val;
								var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, e, realloc0, memory0);
								var ptr1 = encodeRes.ptr;
								var len1 = encodeRes.len;
								variant2_0 = 2;
								variant2_1 = ptr1;
								variant2_2 = len1;
								break;
							}
							default: throw TypeError(`invalid variant tag value \`${JSON.stringify(variant2.tag)}\` (received \`${variant2}\`) specified for \`ConfigValue\``);
						}
						let ret;
						try {
							ret = bridge020SetConfigValue(toInt32(_jcoStrictNumericContext, arg0), ptr0, len0, variant2_0, variant2_1, variant2_2);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let taskResult3 = ret !== 0;
						task.resolve([taskResult3]);
						task.exit();
						return taskResult3;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020GetGlobalValue;
		function getGlobalValue(arg0, arg1) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020GetGlobalValue",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(30);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, arg1, realloc0, memory0);
						var ptr0 = encodeRes.ptr;
						var len0 = encodeRes.len;
						let ret;
						try {
							ret = bridge020GetGlobalValue(toInt32(_jcoStrictNumericContext, arg0), ptr0, len0);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let variant3;
						switch (dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 0, !0)) {
							case 0:
								variant3 = void 0;
								break;
							case 1: {
								let variant2;
								switch (dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 4, !0)) {
									case 0:
										variant2 = {
											tag: "bool-val",
											val: dataView(_jcoDataViewCacheContext, memory0).getUint8((ret >>> 0) + 8, !0) !== 0
										};
										break;
									case 1:
										variant2 = {
											tag: "int-val",
											val: dataView(_jcoDataViewCacheContext, memory0).getInt32((ret >>> 0) + 8, !0)
										};
										break;
									case 2:
										var ptr1 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 8, !0) >>> 0;
										var len1 = dataView(_jcoDataViewCacheContext, memory0).getUint32((ret >>> 0) + 12, !0) >>> 0;
										var buffer1 = memory0.buffer;
										if (ptr1 + len1 * 1 > buffer1.byteLength) throw new WebAssemblyRuntimeError("string pointer/length out of bounds of memory");
										variant2 = {
											tag: "str-val",
											val: _decodeUtf8(WebAssemblyRuntimeError, TEXT_DECODER_UTF8, new Uint8Array(buffer1, ptr1, len1))
										};
										break;
									default: throw TypeError("invalid variant discriminant for ConfigValue");
								}
								variant3 = variant2;
								break;
							}
							default: throw TypeError("invalid variant discriminant for option");
						}
						task.resolve([variant3]);
						let retCopy = variant3;
						try {
							postReturn6(ret);
						} catch (err) {
							err = _postReturnTrap(_jcoComponentPostReturnTrapContext, 0, err);
							task.reject(err);
							throw err;
						}
						task.exit();
						return retCopy;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020SetGlobalValue;
		function setGlobalValue(arg0, arg1, arg2) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020SetGlobalValue",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(3);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setReturnMemoryIdx(0);
			task.setReturnMemory(memory0);
			task.setLiftMemory(memory0 ?? null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, arg1, realloc0, memory0);
						var ptr0 = encodeRes.ptr;
						var len0 = encodeRes.len;
						var variant2 = arg2;
						let variant2_0;
						let variant2_1;
						let variant2_2;
						switch (variant2.tag) {
							case "bool-val": {
								let e = variant2.val;
								variant2_0 = 0;
								variant2_1 = +!!e;
								variant2_2 = 0;
								break;
							}
							case "int-val": {
								let e = variant2.val;
								variant2_0 = 1;
								variant2_1 = toInt32(_jcoStrictNumericContext, e) >>> 0;
								variant2_2 = 0;
								break;
							}
							case "str-val": {
								let e = variant2.val;
								var encodeRes = _utf8AllocateAndEncode(TEXT_ENCODER_UTF8, e, realloc0, memory0);
								var ptr1 = encodeRes.ptr;
								var len1 = encodeRes.len;
								variant2_0 = 2;
								variant2_1 = ptr1;
								variant2_2 = len1;
								break;
							}
							default: throw TypeError(`invalid variant tag value \`${JSON.stringify(variant2.tag)}\` (received \`${variant2}\`) specified for \`ConfigValue\``);
						}
						let ret;
						try {
							ret = bridge020SetGlobalValue(toInt32(_jcoStrictNumericContext, arg0), ptr0, len0, variant2_0, variant2_1, variant2_2);
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let taskResult3 = ret !== 0;
						task.resolve([taskResult3]);
						task.exit();
						return taskResult3;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let bridge020ResetGlobals;
		function resetGlobals(arg0) {
			getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).throwIfTrapped();
			let { task } = createNewCurrentImplicitThread(_jcoTaskCreateContext, {
				componentIdx: 0,
				isAsync: !1,
				isManualAsync: !1,
				preserveFutureResult: !1,
				entryFnName: "bridge020ResetGlobals",
				callbackFnName: null,
				errHandling: "none",
				callingWasmExport: !0,
				stringEncoding: "utf8",
				indexOnEntry: !0
			});
			task.setCalleeIsAsync(!1);
			task.setFuncTypeIsAsync(!1);
			task.setReturnResultTypeIdx(3);
			task.enterSync();
			let threadID = task.defaultThread().id();
			CURRENT_TASK_MAY_BLOCK.value = +!!task.mayBlock();
			task.setLiftMemory(null);
			return _withGlobalCurrentThreadMeta(CURRENT_TASK_META, {
				taskID: task.id(),
				threadID,
				componentIdx: task.componentIdx(),
				fn: () => {
					try {
						let ret;
						try {
							ret = bridge020ResetGlobals(toInt32(_jcoStrictNumericContext, arg0));
						} catch (err) {
							typeof WebAssembly.Exception == "function" && err instanceof WebAssembly.Exception && (err = new WebAssemblyRuntimeError("wasm trap: uncaught exception propagated out of component", { cause: err }));
							getOrCreateAsyncState(_jcoComponentStateLookupContext, 0).markTrapped(err);
							task.setErrored(err);
							task.reject(err);
							task.exit();
							throw err;
						}
						task.endInitialInvocation();
						let taskResult0 = ret !== 0;
						task.resolve([taskResult0]);
						task.exit();
						return taskResult0;
					} catch (err) {
						if (!task.isResolvedState()) {
							task.setErrored(err);
							task.reject(err);
						}
						task.isExited() || task.exit({ skipExclusiveLockCheck: !0 });
						throw err;
					}
				}
			});
		}
		let trampoline0 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 0,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline0.manuallyAsync,
			paramLiftFns: [_liftFlatS32],
			resultLowerFns: [_lowerFlatBool.bind(void 0, _jcoStrictNumericContext)],
			hasResultPointer: !1,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: null,
			stringEncoding: "utf8",
			getMemoryFn: () => null,
			getReallocFn: void 0,
			importFn: _trampoline0
		});
		function trampoline1(handle) {
			if (rscTableRemove(_jcoResourceRemoveContext, handleTable3, handle).own) throw TypeError("unreachable trampoline for resource [ResourceIndex(3)]");
		}
		function trampoline2(handle) {
			let handleEntry = rscTableRemove(_jcoResourceRemoveContext, handleTable4, handle);
			if (handleEntry.own) {
				let rsc = captureTable4.get(handleEntry.rep);
				if (rsc) {
					captureTable4.delete(handleEntry.rep);
					STORE_TRAP.disposed.add(rsc);
					rsc[symbolDispose] && rsc[symbolDispose]();
				} else Descriptor[symbolCabiDispose] && Descriptor[symbolCabiDispose](handleEntry.rep);
			}
		}
		function trampoline3(handle) {
			let handleEntry = rscTableRemove(_jcoResourceRemoveContext, handleTable1, handle);
			if (handleEntry.own) {
				let rsc = captureTable1.get(handleEntry.rep);
				if (rsc) {
					captureTable1.delete(handleEntry.rep);
					STORE_TRAP.disposed.add(rsc);
					rsc[symbolDispose] && rsc[symbolDispose]();
				} else OutputStream[symbolCabiDispose] && OutputStream[symbolCabiDispose](handleEntry.rep);
			}
		}
		function trampoline4(handle) {
			let handleEntry = rscTableRemove(_jcoResourceRemoveContext, handleTable0, handle);
			if (handleEntry.own) {
				let rsc = captureTable0.get(handleEntry.rep);
				if (rsc) {
					captureTable0.delete(handleEntry.rep);
					STORE_TRAP.disposed.add(rsc);
					rsc[symbolDispose] && rsc[symbolDispose]();
				} else Error$1[symbolCabiDispose] && Error$1[symbolCabiDispose](handleEntry.rep);
			}
		}
		function trampoline5(handle) {
			let handleEntry = rscTableRemove(_jcoResourceRemoveContext, handleTable2, handle);
			if (handleEntry.own) {
				let rsc = captureTable2.get(handleEntry.rep);
				if (rsc) {
					captureTable2.delete(handleEntry.rep);
					STORE_TRAP.disposed.add(rsc);
					rsc[symbolDispose] && rsc[symbolDispose]();
				} else InputStream[symbolCabiDispose] && InputStream[symbolCabiDispose](handleEntry.rep);
			}
		}
		let trampoline6 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 6,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline6.manuallyAsync,
			paramLiftFns: [],
			resultLowerFns: [_lowerFlatOwn(_jcoStrictNumericContext, {
				componentIdx: 0,
				tableIdx: 1,
				lowerFn: function lowerImportedOwnedHost_OutputStream(obj) {
					if (!(obj instanceof OutputStream)) throw TypeError("Resource error: Not a valid \"OutputStream\" resource.");
					let handle = obj[symbolRscHandle];
					if (!handle) {
						let rep = (obj[symbolRscRep] ?? ++captureCnt1) >>> 0;
						captureTable1.set(rep, obj);
						handle = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable1, rep);
					}
					return handle;
				}
			})],
			hasResultPointer: !1,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: null,
			stringEncoding: "utf8",
			getMemoryFn: () => null,
			getReallocFn: void 0,
			importFn: _trampoline6
		});
		let trampoline7 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 7,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline7.manuallyAsync,
			paramLiftFns: [],
			resultLowerFns: [_lowerFlatOwn(_jcoStrictNumericContext, {
				componentIdx: 0,
				tableIdx: 2,
				lowerFn: function lowerImportedOwnedHost_InputStream(obj) {
					if (!(obj instanceof InputStream)) throw TypeError("Resource error: Not a valid \"InputStream\" resource.");
					let handle = obj[symbolRscHandle];
					if (!handle) {
						let rep = (obj[symbolRscRep] ?? ++captureCnt2) >>> 0;
						captureTable2.set(rep, obj);
						handle = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable2, rep);
					}
					return handle;
				}
			})],
			hasResultPointer: !1,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: null,
			stringEncoding: "utf8",
			getMemoryFn: () => null,
			getReallocFn: void 0,
			importFn: _trampoline7
		});
		let trampoline8 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 8,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline8.manuallyAsync,
			paramLiftFns: [],
			resultLowerFns: [_lowerFlatOwn(_jcoStrictNumericContext, {
				componentIdx: 0,
				tableIdx: 1,
				lowerFn: function lowerImportedOwnedHost_OutputStream(obj) {
					if (!(obj instanceof OutputStream)) throw TypeError("Resource error: Not a valid \"OutputStream\" resource.");
					let handle = obj[symbolRscHandle];
					if (!handle) {
						let rep = (obj[symbolRscRep] ?? ++captureCnt1) >>> 0;
						captureTable1.set(rep, obj);
						handle = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable1, rep);
					}
					return handle;
				}
			})],
			hasResultPointer: !1,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: null,
			stringEncoding: "utf8",
			getMemoryFn: () => null,
			getReallocFn: void 0,
			importFn: _trampoline8
		});
		let trampoline9 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 9,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline9.manuallyAsync,
			paramLiftFns: [_liftFlatResult(_jcoLiftVariantContext, {
				caseMetas: [[
					"ok",
					null,
					0,
					0,
					0,
					[]
				], [
					"err",
					null,
					0,
					0,
					0,
					[]
				]],
				variantSize32: 1,
				variantAlign32: 1,
				variantPayloadOffset32: 1,
				variantFlatCount: 1,
				variantPayloadFlatTypes: []
			})],
			resultLowerFns: [],
			hasResultPointer: !1,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: null,
			stringEncoding: "utf8",
			getMemoryFn: () => null,
			getReallocFn: void 0,
			importFn: _trampoline9
		});
		let trampoline10 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 10,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline10.manuallyAsync,
			paramLiftFns: [
				_liftFlatS32,
				_liftFlatStringAny.bind(void 0, _jcoLiftStringContext),
				_liftFlatList(_jcoLiftListContext, {
					elemLiftFn: _liftFlatVariant(_jcoLiftVariantContext, {
						caseMetas: [
							[
								"int-val",
								_liftFlatS32,
								4,
								4,
								1,
								["i32"]
							],
							[
								"float-val",
								_liftFlatFloat32,
								4,
								4,
								1,
								["f32"]
							],
							[
								"str-val",
								_liftFlatStringAny.bind(void 0, _jcoLiftStringContext),
								8,
								4,
								2,
								["i32", "i32"]
							],
							[
								"null-val",
								null,
								0,
								0,
								0,
								[]
							]
						],
						variantSize32: 12,
						variantAlign32: 4,
						variantPayloadOffset32: 4,
						variantFlatCount: 3,
						variantPayloadFlatTypes: ["i32", "i32"]
					}),
					elemAlign32: 4,
					elemSize32: 12,
					typedArray: void 0
				})
			],
			resultLowerFns: [_lowerFlatRecord({
				fieldMetas: [[
					"value",
					_lowerFlatVariant(_jcoStrictNumericContext, {
						caseMetas: [
							[
								"int-val",
								_lowerFlatS32.bind(void 0, _jcoStrictNumericContext),
								4,
								4,
								1
							],
							[
								"float-val",
								_lowerFlatFloat32.bind(void 0, _jcoStrictNumericContext),
								4,
								4,
								1
							],
							[
								"str-val",
								_lowerFlatStringAny.bind(void 0, _jcoLowerStringContext),
								8,
								4,
								2
							],
							[
								"null-val",
								null,
								0,
								0,
								0
							]
						],
						variantSize32: 12,
						variantAlign32: 4,
						variantPayloadOffset32: 4,
						variantFlatCount: 3
					}),
					12,
					4
				], [
					"error",
					_lowerFlatOption(_jcoStrictNumericContext, {
						caseMetas: [[
							"none",
							null,
							0,
							0,
							0
						], [
							"some",
							_lowerFlatRecord({
								fieldMetas: [[
									"kind",
									_lowerFlatEnum(_jcoStrictNumericContext, {
										caseMetas: [
											[
												"unknown",
												null,
												1,
												1,
												1
											],
											[
												"var-not-set",
												null,
												1,
												1,
												1
											],
											[
												"cycle-detected",
												null,
												1,
												1,
												1
											],
											[
												"missing-return",
												null,
												1,
												1,
												1
											],
											[
												"arg-count-mismatch",
												null,
												1,
												1,
												1
											],
											[
												"missing-arg",
												null,
												1,
												1,
												1
											],
											[
												"unknown-arg",
												null,
												1,
												1,
												1
											],
											[
												"type-mismatch",
												null,
												1,
												1,
												1
											],
											[
												"host-dispatch-failed",
												null,
												1,
												1,
												1
											]
										],
										variantSize32: 1,
										variantAlign32: 1,
										variantPayloadOffset32: 1,
										variantFlatCount: 1
									}),
									1,
									1
								], [
									"message",
									_lowerFlatStringAny.bind(void 0, _jcoLowerStringContext),
									8,
									4
								]],
								size32: 12,
								align32: 4
							}),
							12,
							4,
							3
						]],
						variantSize32: 16,
						variantAlign32: 4,
						variantPayloadOffset32: 4,
						variantFlatCount: 4,
						payloadMaybeNull: !1
					}),
					16,
					4
				]],
				size32: 28,
				align32: 4
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: () => realloc0,
			importFn: _trampoline10
		});
		let trampoline11 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 11,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline11.manuallyAsync,
			paramLiftFns: [
				_liftFlatS32,
				_liftFlatEnum(_jcoLiftVariantContext, {
					caseMetas: [
						[
							"action-enter",
							null,
							1,
							1,
							1
						],
						[
							"action-exit",
							null,
							1,
							1,
							1
						],
						[
							"event-enter",
							null,
							1,
							1,
							1
						],
						[
							"event-exit",
							null,
							1,
							1,
							1
						],
						[
							"fn-enter",
							null,
							1,
							1,
							1
						],
						[
							"fn-exit",
							null,
							1,
							1,
							1
						],
						[
							"cond-eval",
							null,
							1,
							1,
							1
						],
						[
							"loop-iter",
							null,
							1,
							1,
							1
						],
						[
							"note",
							null,
							1,
							1,
							1
						],
						[
							"error",
							null,
							1,
							1,
							1
						]
					],
					variantSize32: 1,
					variantAlign32: 1,
					variantPayloadOffset32: 1,
					variantFlatCount: 1
				}),
				_liftFlatStringAny.bind(void 0, _jcoLiftStringContext),
				_liftFlatS32
			],
			resultLowerFns: [],
			hasResultPointer: !1,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline11
		});
		let trampoline12 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 12,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline12.manuallyAsync,
			paramLiftFns: [
				_liftFlatS32,
				_liftFlatStringAny.bind(void 0, _jcoLiftStringContext),
				_liftFlatS32
			],
			resultLowerFns: [],
			hasResultPointer: !1,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline12
		});
		let trampoline13 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 13,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline13.manuallyAsync,
			paramLiftFns: [],
			resultLowerFns: [_lowerFlatList(_jcoLowerListContext, {
				elemLowerFn: _lowerFlatStringAny.bind(void 0, _jcoLowerStringContext),
				elemSize32: 8,
				elemAlign32: 4,
				typedArray: void 0
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: () => realloc1,
			importFn: _trampoline13
		});
		let trampoline14 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 14,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline14.manuallyAsync,
			paramLiftFns: [_liftFlatBorrow.bind(null, 0)],
			resultLowerFns: [_lowerFlatOption(_jcoStrictNumericContext, {
				caseMetas: [[
					"none",
					null,
					0,
					0,
					0
				], [
					"some",
					_lowerFlatEnum(_jcoStrictNumericContext, {
						caseMetas: [
							[
								"access",
								null,
								1,
								1,
								1
							],
							[
								"would-block",
								null,
								1,
								1,
								1
							],
							[
								"already",
								null,
								1,
								1,
								1
							],
							[
								"bad-descriptor",
								null,
								1,
								1,
								1
							],
							[
								"busy",
								null,
								1,
								1,
								1
							],
							[
								"deadlock",
								null,
								1,
								1,
								1
							],
							[
								"quota",
								null,
								1,
								1,
								1
							],
							[
								"exist",
								null,
								1,
								1,
								1
							],
							[
								"file-too-large",
								null,
								1,
								1,
								1
							],
							[
								"illegal-byte-sequence",
								null,
								1,
								1,
								1
							],
							[
								"in-progress",
								null,
								1,
								1,
								1
							],
							[
								"interrupted",
								null,
								1,
								1,
								1
							],
							[
								"invalid",
								null,
								1,
								1,
								1
							],
							[
								"io",
								null,
								1,
								1,
								1
							],
							[
								"is-directory",
								null,
								1,
								1,
								1
							],
							[
								"loop",
								null,
								1,
								1,
								1
							],
							[
								"too-many-links",
								null,
								1,
								1,
								1
							],
							[
								"message-size",
								null,
								1,
								1,
								1
							],
							[
								"name-too-long",
								null,
								1,
								1,
								1
							],
							[
								"no-device",
								null,
								1,
								1,
								1
							],
							[
								"no-entry",
								null,
								1,
								1,
								1
							],
							[
								"no-lock",
								null,
								1,
								1,
								1
							],
							[
								"insufficient-memory",
								null,
								1,
								1,
								1
							],
							[
								"insufficient-space",
								null,
								1,
								1,
								1
							],
							[
								"not-directory",
								null,
								1,
								1,
								1
							],
							[
								"not-empty",
								null,
								1,
								1,
								1
							],
							[
								"not-recoverable",
								null,
								1,
								1,
								1
							],
							[
								"unsupported",
								null,
								1,
								1,
								1
							],
							[
								"no-tty",
								null,
								1,
								1,
								1
							],
							[
								"no-such-device",
								null,
								1,
								1,
								1
							],
							[
								"overflow",
								null,
								1,
								1,
								1
							],
							[
								"not-permitted",
								null,
								1,
								1,
								1
							],
							[
								"pipe",
								null,
								1,
								1,
								1
							],
							[
								"read-only",
								null,
								1,
								1,
								1
							],
							[
								"invalid-seek",
								null,
								1,
								1,
								1
							],
							[
								"text-file-busy",
								null,
								1,
								1,
								1
							],
							[
								"cross-device",
								null,
								1,
								1,
								1
							]
						],
						variantSize32: 1,
						variantAlign32: 1,
						variantPayloadOffset32: 1,
						variantFlatCount: 1
					}),
					1,
					1,
					1
				]],
				variantSize32: 2,
				variantAlign32: 1,
				variantPayloadOffset32: 1,
				variantFlatCount: 2,
				payloadMaybeNull: !1
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline14
		});
		let trampoline15 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 15,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline15.manuallyAsync,
			paramLiftFns: [_liftFlatBorrow.bind(null, 4), _liftFlatU64],
			resultLowerFns: [_lowerFlatResult(_jcoStrictNumericContext, {
				caseMetas: [[
					"ok",
					_lowerFlatOwn(_jcoStrictNumericContext, {
						componentIdx: 0,
						tableIdx: 1,
						lowerFn: function lowerImportedOwnedHost_OutputStream(obj) {
							if (!(obj instanceof OutputStream)) throw TypeError("Resource error: Not a valid \"OutputStream\" resource.");
							let handle = obj[symbolRscHandle];
							if (!handle) {
								let rep = (obj[symbolRscRep] ?? ++captureCnt1) >>> 0;
								captureTable1.set(rep, obj);
								handle = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable1, rep);
							}
							return handle;
						}
					}),
					8,
					4,
					4
				], [
					"err",
					_lowerFlatEnum(_jcoStrictNumericContext, {
						caseMetas: [
							[
								"access",
								null,
								1,
								1,
								1
							],
							[
								"would-block",
								null,
								1,
								1,
								1
							],
							[
								"already",
								null,
								1,
								1,
								1
							],
							[
								"bad-descriptor",
								null,
								1,
								1,
								1
							],
							[
								"busy",
								null,
								1,
								1,
								1
							],
							[
								"deadlock",
								null,
								1,
								1,
								1
							],
							[
								"quota",
								null,
								1,
								1,
								1
							],
							[
								"exist",
								null,
								1,
								1,
								1
							],
							[
								"file-too-large",
								null,
								1,
								1,
								1
							],
							[
								"illegal-byte-sequence",
								null,
								1,
								1,
								1
							],
							[
								"in-progress",
								null,
								1,
								1,
								1
							],
							[
								"interrupted",
								null,
								1,
								1,
								1
							],
							[
								"invalid",
								null,
								1,
								1,
								1
							],
							[
								"io",
								null,
								1,
								1,
								1
							],
							[
								"is-directory",
								null,
								1,
								1,
								1
							],
							[
								"loop",
								null,
								1,
								1,
								1
							],
							[
								"too-many-links",
								null,
								1,
								1,
								1
							],
							[
								"message-size",
								null,
								1,
								1,
								1
							],
							[
								"name-too-long",
								null,
								1,
								1,
								1
							],
							[
								"no-device",
								null,
								1,
								1,
								1
							],
							[
								"no-entry",
								null,
								1,
								1,
								1
							],
							[
								"no-lock",
								null,
								1,
								1,
								1
							],
							[
								"insufficient-memory",
								null,
								1,
								1,
								1
							],
							[
								"insufficient-space",
								null,
								1,
								1,
								1
							],
							[
								"not-directory",
								null,
								1,
								1,
								1
							],
							[
								"not-empty",
								null,
								1,
								1,
								1
							],
							[
								"not-recoverable",
								null,
								1,
								1,
								1
							],
							[
								"unsupported",
								null,
								1,
								1,
								1
							],
							[
								"no-tty",
								null,
								1,
								1,
								1
							],
							[
								"no-such-device",
								null,
								1,
								1,
								1
							],
							[
								"overflow",
								null,
								1,
								1,
								1
							],
							[
								"not-permitted",
								null,
								1,
								1,
								1
							],
							[
								"pipe",
								null,
								1,
								1,
								1
							],
							[
								"read-only",
								null,
								1,
								1,
								1
							],
							[
								"invalid-seek",
								null,
								1,
								1,
								1
							],
							[
								"text-file-busy",
								null,
								1,
								1,
								1
							],
							[
								"cross-device",
								null,
								1,
								1,
								1
							]
						],
						variantSize32: 1,
						variantAlign32: 1,
						variantPayloadOffset32: 1,
						variantFlatCount: 1
					}),
					8,
					4,
					4
				]],
				variantSize32: 8,
				variantAlign32: 4,
				variantPayloadOffset32: 4,
				variantFlatCount: 2
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline15
		});
		let trampoline16 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 16,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline16.manuallyAsync,
			paramLiftFns: [_liftFlatBorrow.bind(null, 4)],
			resultLowerFns: [_lowerFlatResult(_jcoStrictNumericContext, {
				caseMetas: [[
					"ok",
					_lowerFlatOwn(_jcoStrictNumericContext, {
						componentIdx: 0,
						tableIdx: 1,
						lowerFn: function lowerImportedOwnedHost_OutputStream(obj) {
							if (!(obj instanceof OutputStream)) throw TypeError("Resource error: Not a valid \"OutputStream\" resource.");
							let handle = obj[symbolRscHandle];
							if (!handle) {
								let rep = (obj[symbolRscRep] ?? ++captureCnt1) >>> 0;
								captureTable1.set(rep, obj);
								handle = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable1, rep);
							}
							return handle;
						}
					}),
					8,
					4,
					4
				], [
					"err",
					_lowerFlatEnum(_jcoStrictNumericContext, {
						caseMetas: [
							[
								"access",
								null,
								1,
								1,
								1
							],
							[
								"would-block",
								null,
								1,
								1,
								1
							],
							[
								"already",
								null,
								1,
								1,
								1
							],
							[
								"bad-descriptor",
								null,
								1,
								1,
								1
							],
							[
								"busy",
								null,
								1,
								1,
								1
							],
							[
								"deadlock",
								null,
								1,
								1,
								1
							],
							[
								"quota",
								null,
								1,
								1,
								1
							],
							[
								"exist",
								null,
								1,
								1,
								1
							],
							[
								"file-too-large",
								null,
								1,
								1,
								1
							],
							[
								"illegal-byte-sequence",
								null,
								1,
								1,
								1
							],
							[
								"in-progress",
								null,
								1,
								1,
								1
							],
							[
								"interrupted",
								null,
								1,
								1,
								1
							],
							[
								"invalid",
								null,
								1,
								1,
								1
							],
							[
								"io",
								null,
								1,
								1,
								1
							],
							[
								"is-directory",
								null,
								1,
								1,
								1
							],
							[
								"loop",
								null,
								1,
								1,
								1
							],
							[
								"too-many-links",
								null,
								1,
								1,
								1
							],
							[
								"message-size",
								null,
								1,
								1,
								1
							],
							[
								"name-too-long",
								null,
								1,
								1,
								1
							],
							[
								"no-device",
								null,
								1,
								1,
								1
							],
							[
								"no-entry",
								null,
								1,
								1,
								1
							],
							[
								"no-lock",
								null,
								1,
								1,
								1
							],
							[
								"insufficient-memory",
								null,
								1,
								1,
								1
							],
							[
								"insufficient-space",
								null,
								1,
								1,
								1
							],
							[
								"not-directory",
								null,
								1,
								1,
								1
							],
							[
								"not-empty",
								null,
								1,
								1,
								1
							],
							[
								"not-recoverable",
								null,
								1,
								1,
								1
							],
							[
								"unsupported",
								null,
								1,
								1,
								1
							],
							[
								"no-tty",
								null,
								1,
								1,
								1
							],
							[
								"no-such-device",
								null,
								1,
								1,
								1
							],
							[
								"overflow",
								null,
								1,
								1,
								1
							],
							[
								"not-permitted",
								null,
								1,
								1,
								1
							],
							[
								"pipe",
								null,
								1,
								1,
								1
							],
							[
								"read-only",
								null,
								1,
								1,
								1
							],
							[
								"invalid-seek",
								null,
								1,
								1,
								1
							],
							[
								"text-file-busy",
								null,
								1,
								1,
								1
							],
							[
								"cross-device",
								null,
								1,
								1,
								1
							]
						],
						variantSize32: 1,
						variantAlign32: 1,
						variantPayloadOffset32: 1,
						variantFlatCount: 1
					}),
					8,
					4,
					4
				]],
				variantSize32: 8,
				variantAlign32: 4,
				variantPayloadOffset32: 4,
				variantFlatCount: 2
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline16
		});
		let trampoline17 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 17,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline17.manuallyAsync,
			paramLiftFns: [_liftFlatBorrow.bind(null, 4)],
			resultLowerFns: [_lowerFlatResult(_jcoStrictNumericContext, {
				caseMetas: [[
					"ok",
					_lowerFlatEnum(_jcoStrictNumericContext, {
						caseMetas: [
							[
								"unknown",
								null,
								1,
								1,
								1
							],
							[
								"block-device",
								null,
								1,
								1,
								1
							],
							[
								"character-device",
								null,
								1,
								1,
								1
							],
							[
								"directory",
								null,
								1,
								1,
								1
							],
							[
								"fifo",
								null,
								1,
								1,
								1
							],
							[
								"symbolic-link",
								null,
								1,
								1,
								1
							],
							[
								"regular-file",
								null,
								1,
								1,
								1
							],
							[
								"socket",
								null,
								1,
								1,
								1
							]
						],
						variantSize32: 1,
						variantAlign32: 1,
						variantPayloadOffset32: 1,
						variantFlatCount: 1
					}),
					2,
					1,
					1
				], [
					"err",
					_lowerFlatEnum(_jcoStrictNumericContext, {
						caseMetas: [
							[
								"access",
								null,
								1,
								1,
								1
							],
							[
								"would-block",
								null,
								1,
								1,
								1
							],
							[
								"already",
								null,
								1,
								1,
								1
							],
							[
								"bad-descriptor",
								null,
								1,
								1,
								1
							],
							[
								"busy",
								null,
								1,
								1,
								1
							],
							[
								"deadlock",
								null,
								1,
								1,
								1
							],
							[
								"quota",
								null,
								1,
								1,
								1
							],
							[
								"exist",
								null,
								1,
								1,
								1
							],
							[
								"file-too-large",
								null,
								1,
								1,
								1
							],
							[
								"illegal-byte-sequence",
								null,
								1,
								1,
								1
							],
							[
								"in-progress",
								null,
								1,
								1,
								1
							],
							[
								"interrupted",
								null,
								1,
								1,
								1
							],
							[
								"invalid",
								null,
								1,
								1,
								1
							],
							[
								"io",
								null,
								1,
								1,
								1
							],
							[
								"is-directory",
								null,
								1,
								1,
								1
							],
							[
								"loop",
								null,
								1,
								1,
								1
							],
							[
								"too-many-links",
								null,
								1,
								1,
								1
							],
							[
								"message-size",
								null,
								1,
								1,
								1
							],
							[
								"name-too-long",
								null,
								1,
								1,
								1
							],
							[
								"no-device",
								null,
								1,
								1,
								1
							],
							[
								"no-entry",
								null,
								1,
								1,
								1
							],
							[
								"no-lock",
								null,
								1,
								1,
								1
							],
							[
								"insufficient-memory",
								null,
								1,
								1,
								1
							],
							[
								"insufficient-space",
								null,
								1,
								1,
								1
							],
							[
								"not-directory",
								null,
								1,
								1,
								1
							],
							[
								"not-empty",
								null,
								1,
								1,
								1
							],
							[
								"not-recoverable",
								null,
								1,
								1,
								1
							],
							[
								"unsupported",
								null,
								1,
								1,
								1
							],
							[
								"no-tty",
								null,
								1,
								1,
								1
							],
							[
								"no-such-device",
								null,
								1,
								1,
								1
							],
							[
								"overflow",
								null,
								1,
								1,
								1
							],
							[
								"not-permitted",
								null,
								1,
								1,
								1
							],
							[
								"pipe",
								null,
								1,
								1,
								1
							],
							[
								"read-only",
								null,
								1,
								1,
								1
							],
							[
								"invalid-seek",
								null,
								1,
								1,
								1
							],
							[
								"text-file-busy",
								null,
								1,
								1,
								1
							],
							[
								"cross-device",
								null,
								1,
								1,
								1
							]
						],
						variantSize32: 1,
						variantAlign32: 1,
						variantPayloadOffset32: 1,
						variantFlatCount: 1
					}),
					2,
					1,
					1
				]],
				variantSize32: 2,
				variantAlign32: 1,
				variantPayloadOffset32: 1,
				variantFlatCount: 2
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline17
		});
		let trampoline18 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 18,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline18.manuallyAsync,
			paramLiftFns: [_liftFlatBorrow.bind(null, 4)],
			resultLowerFns: [_lowerFlatResult(_jcoStrictNumericContext, {
				caseMetas: [[
					"ok",
					_lowerFlatRecord({
						fieldMetas: [
							[
								"type",
								_lowerFlatEnum(_jcoStrictNumericContext, {
									caseMetas: [
										[
											"unknown",
											null,
											1,
											1,
											1
										],
										[
											"block-device",
											null,
											1,
											1,
											1
										],
										[
											"character-device",
											null,
											1,
											1,
											1
										],
										[
											"directory",
											null,
											1,
											1,
											1
										],
										[
											"fifo",
											null,
											1,
											1,
											1
										],
										[
											"symbolic-link",
											null,
											1,
											1,
											1
										],
										[
											"regular-file",
											null,
											1,
											1,
											1
										],
										[
											"socket",
											null,
											1,
											1,
											1
										]
									],
									variantSize32: 1,
									variantAlign32: 1,
									variantPayloadOffset32: 1,
									variantFlatCount: 1
								}),
								1,
								1
							],
							[
								"linkCount",
								_lowerFlatU64.bind(void 0, _jcoStrictNumericContext),
								8,
								8
							],
							[
								"size",
								_lowerFlatU64.bind(void 0, _jcoStrictNumericContext),
								8,
								8
							],
							[
								"dataAccessTimestamp",
								_lowerFlatOption(_jcoStrictNumericContext, {
									caseMetas: [[
										"none",
										null,
										0,
										0,
										0
									], [
										"some",
										_lowerFlatRecord({
											fieldMetas: [[
												"seconds",
												_lowerFlatU64.bind(void 0, _jcoStrictNumericContext),
												8,
												8
											], [
												"nanoseconds",
												_lowerFlatU32.bind(void 0, _jcoStrictNumericContext),
												4,
												4
											]],
											size32: 16,
											align32: 8
										}),
										16,
										8,
										2
									]],
									variantSize32: 24,
									variantAlign32: 8,
									variantPayloadOffset32: 8,
									variantFlatCount: 3,
									payloadMaybeNull: !1
								}),
								24,
								8
							],
							[
								"dataModificationTimestamp",
								_lowerFlatOption(_jcoStrictNumericContext, {
									caseMetas: [[
										"none",
										null,
										0,
										0,
										0
									], [
										"some",
										_lowerFlatRecord({
											fieldMetas: [[
												"seconds",
												_lowerFlatU64.bind(void 0, _jcoStrictNumericContext),
												8,
												8
											], [
												"nanoseconds",
												_lowerFlatU32.bind(void 0, _jcoStrictNumericContext),
												4,
												4
											]],
											size32: 16,
											align32: 8
										}),
										16,
										8,
										2
									]],
									variantSize32: 24,
									variantAlign32: 8,
									variantPayloadOffset32: 8,
									variantFlatCount: 3,
									payloadMaybeNull: !1
								}),
								24,
								8
							],
							[
								"statusChangeTimestamp",
								_lowerFlatOption(_jcoStrictNumericContext, {
									caseMetas: [[
										"none",
										null,
										0,
										0,
										0
									], [
										"some",
										_lowerFlatRecord({
											fieldMetas: [[
												"seconds",
												_lowerFlatU64.bind(void 0, _jcoStrictNumericContext),
												8,
												8
											], [
												"nanoseconds",
												_lowerFlatU32.bind(void 0, _jcoStrictNumericContext),
												4,
												4
											]],
											size32: 16,
											align32: 8
										}),
										16,
										8,
										2
									]],
									variantSize32: 24,
									variantAlign32: 8,
									variantPayloadOffset32: 8,
									variantFlatCount: 3,
									payloadMaybeNull: !1
								}),
								24,
								8
							]
						],
						size32: 96,
						align32: 8
					}),
					104,
					8,
					8
				], [
					"err",
					_lowerFlatEnum(_jcoStrictNumericContext, {
						caseMetas: [
							[
								"access",
								null,
								1,
								1,
								1
							],
							[
								"would-block",
								null,
								1,
								1,
								1
							],
							[
								"already",
								null,
								1,
								1,
								1
							],
							[
								"bad-descriptor",
								null,
								1,
								1,
								1
							],
							[
								"busy",
								null,
								1,
								1,
								1
							],
							[
								"deadlock",
								null,
								1,
								1,
								1
							],
							[
								"quota",
								null,
								1,
								1,
								1
							],
							[
								"exist",
								null,
								1,
								1,
								1
							],
							[
								"file-too-large",
								null,
								1,
								1,
								1
							],
							[
								"illegal-byte-sequence",
								null,
								1,
								1,
								1
							],
							[
								"in-progress",
								null,
								1,
								1,
								1
							],
							[
								"interrupted",
								null,
								1,
								1,
								1
							],
							[
								"invalid",
								null,
								1,
								1,
								1
							],
							[
								"io",
								null,
								1,
								1,
								1
							],
							[
								"is-directory",
								null,
								1,
								1,
								1
							],
							[
								"loop",
								null,
								1,
								1,
								1
							],
							[
								"too-many-links",
								null,
								1,
								1,
								1
							],
							[
								"message-size",
								null,
								1,
								1,
								1
							],
							[
								"name-too-long",
								null,
								1,
								1,
								1
							],
							[
								"no-device",
								null,
								1,
								1,
								1
							],
							[
								"no-entry",
								null,
								1,
								1,
								1
							],
							[
								"no-lock",
								null,
								1,
								1,
								1
							],
							[
								"insufficient-memory",
								null,
								1,
								1,
								1
							],
							[
								"insufficient-space",
								null,
								1,
								1,
								1
							],
							[
								"not-directory",
								null,
								1,
								1,
								1
							],
							[
								"not-empty",
								null,
								1,
								1,
								1
							],
							[
								"not-recoverable",
								null,
								1,
								1,
								1
							],
							[
								"unsupported",
								null,
								1,
								1,
								1
							],
							[
								"no-tty",
								null,
								1,
								1,
								1
							],
							[
								"no-such-device",
								null,
								1,
								1,
								1
							],
							[
								"overflow",
								null,
								1,
								1,
								1
							],
							[
								"not-permitted",
								null,
								1,
								1,
								1
							],
							[
								"pipe",
								null,
								1,
								1,
								1
							],
							[
								"read-only",
								null,
								1,
								1,
								1
							],
							[
								"invalid-seek",
								null,
								1,
								1,
								1
							],
							[
								"text-file-busy",
								null,
								1,
								1,
								1
							],
							[
								"cross-device",
								null,
								1,
								1,
								1
							]
						],
						variantSize32: 1,
						variantAlign32: 1,
						variantPayloadOffset32: 1,
						variantFlatCount: 1
					}),
					104,
					8,
					8
				]],
				variantSize32: 104,
				variantAlign32: 8,
				variantPayloadOffset32: 8,
				variantFlatCount: 13
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline18
		});
		let trampoline19 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 19,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline19.manuallyAsync,
			paramLiftFns: [_liftFlatBorrow.bind(null, 1)],
			resultLowerFns: [_lowerFlatResult(_jcoStrictNumericContext, {
				caseMetas: [[
					"ok",
					_lowerFlatU64.bind(void 0, _jcoStrictNumericContext),
					16,
					8,
					8
				], [
					"err",
					_lowerFlatVariant(_jcoStrictNumericContext, {
						caseMetas: [[
							"last-operation-failed",
							_lowerFlatOwn(_jcoStrictNumericContext, {
								componentIdx: 0,
								tableIdx: 0,
								lowerFn: function lowerImportedOwnedHost_Error$1(obj) {
									if (!(obj instanceof Error$1)) throw TypeError("Resource error: Not a valid \"Error$1\" resource.");
									let handle = obj[symbolRscHandle];
									if (!handle) {
										let rep = (obj[symbolRscRep] ?? ++captureCnt0) >>> 0;
										captureTable0.set(rep, obj);
										handle = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable0, rep);
									}
									return handle;
								}
							}),
							4,
							4,
							1
						], [
							"closed",
							null,
							0,
							0,
							0
						]],
						variantSize32: 8,
						variantAlign32: 4,
						variantPayloadOffset32: 4,
						variantFlatCount: 2
					}),
					16,
					8,
					8
				]],
				variantSize32: 16,
				variantAlign32: 8,
				variantPayloadOffset32: 8,
				variantFlatCount: 3
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline19
		});
		let trampoline20 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 20,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline20.manuallyAsync,
			paramLiftFns: [_liftFlatBorrow.bind(null, 1), _liftFlatList(_jcoLiftListContext, {
				elemLiftFn: _liftFlatU8,
				elemAlign32: 1,
				elemSize32: 1,
				typedArray: Uint8Array
			})],
			resultLowerFns: [_lowerFlatResult(_jcoStrictNumericContext, {
				caseMetas: [[
					"ok",
					null,
					12,
					4,
					4
				], [
					"err",
					_lowerFlatVariant(_jcoStrictNumericContext, {
						caseMetas: [[
							"last-operation-failed",
							_lowerFlatOwn(_jcoStrictNumericContext, {
								componentIdx: 0,
								tableIdx: 0,
								lowerFn: function lowerImportedOwnedHost_Error$1(obj) {
									if (!(obj instanceof Error$1)) throw TypeError("Resource error: Not a valid \"Error$1\" resource.");
									let handle = obj[symbolRscHandle];
									if (!handle) {
										let rep = (obj[symbolRscRep] ?? ++captureCnt0) >>> 0;
										captureTable0.set(rep, obj);
										handle = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable0, rep);
									}
									return handle;
								}
							}),
							4,
							4,
							1
						], [
							"closed",
							null,
							0,
							0,
							0
						]],
						variantSize32: 8,
						variantAlign32: 4,
						variantPayloadOffset32: 4,
						variantFlatCount: 2
					}),
					12,
					4,
					4
				]],
				variantSize32: 12,
				variantAlign32: 4,
				variantPayloadOffset32: 4,
				variantFlatCount: 3
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline20
		});
		let trampoline21 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 21,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline21.manuallyAsync,
			paramLiftFns: [_liftFlatBorrow.bind(null, 1)],
			resultLowerFns: [_lowerFlatResult(_jcoStrictNumericContext, {
				caseMetas: [[
					"ok",
					null,
					12,
					4,
					4
				], [
					"err",
					_lowerFlatVariant(_jcoStrictNumericContext, {
						caseMetas: [[
							"last-operation-failed",
							_lowerFlatOwn(_jcoStrictNumericContext, {
								componentIdx: 0,
								tableIdx: 0,
								lowerFn: function lowerImportedOwnedHost_Error$1(obj) {
									if (!(obj instanceof Error$1)) throw TypeError("Resource error: Not a valid \"Error$1\" resource.");
									let handle = obj[symbolRscHandle];
									if (!handle) {
										let rep = (obj[symbolRscRep] ?? ++captureCnt0) >>> 0;
										captureTable0.set(rep, obj);
										handle = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable0, rep);
									}
									return handle;
								}
							}),
							4,
							4,
							1
						], [
							"closed",
							null,
							0,
							0,
							0
						]],
						variantSize32: 8,
						variantAlign32: 4,
						variantPayloadOffset32: 4,
						variantFlatCount: 2
					}),
					12,
					4,
					4
				]],
				variantSize32: 12,
				variantAlign32: 4,
				variantPayloadOffset32: 4,
				variantFlatCount: 3
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline21
		});
		let trampoline22 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 22,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline22.manuallyAsync,
			paramLiftFns: [_liftFlatBorrow.bind(null, 1), _liftFlatList(_jcoLiftListContext, {
				elemLiftFn: _liftFlatU8,
				elemAlign32: 1,
				elemSize32: 1,
				typedArray: Uint8Array
			})],
			resultLowerFns: [_lowerFlatResult(_jcoStrictNumericContext, {
				caseMetas: [[
					"ok",
					null,
					12,
					4,
					4
				], [
					"err",
					_lowerFlatVariant(_jcoStrictNumericContext, {
						caseMetas: [[
							"last-operation-failed",
							_lowerFlatOwn(_jcoStrictNumericContext, {
								componentIdx: 0,
								tableIdx: 0,
								lowerFn: function lowerImportedOwnedHost_Error$1(obj) {
									if (!(obj instanceof Error$1)) throw TypeError("Resource error: Not a valid \"Error$1\" resource.");
									let handle = obj[symbolRscHandle];
									if (!handle) {
										let rep = (obj[symbolRscRep] ?? ++captureCnt0) >>> 0;
										captureTable0.set(rep, obj);
										handle = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable0, rep);
									}
									return handle;
								}
							}),
							4,
							4,
							1
						], [
							"closed",
							null,
							0,
							0,
							0
						]],
						variantSize32: 8,
						variantAlign32: 4,
						variantPayloadOffset32: 4,
						variantFlatCount: 2
					}),
					12,
					4,
					4
				]],
				variantSize32: 12,
				variantAlign32: 4,
				variantPayloadOffset32: 4,
				variantFlatCount: 3
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: void 0,
			importFn: _trampoline22
		});
		let trampoline23 = _lowerImportBackwardsCompat.bind(null, _jcoTaskCompatImportContext, {
			trampolineIdx: 23,
			componentIdx: 0,
			isAsync: !1,
			isManualAsync: _trampoline23.manuallyAsync,
			paramLiftFns: [],
			resultLowerFns: [_lowerFlatList(_jcoLowerListContext, {
				elemLowerFn: _lowerFlatTuple({
					elemLowerMetas: [[
						_lowerFlatOwn(_jcoStrictNumericContext, {
							componentIdx: 0,
							tableIdx: 4,
							lowerFn: function lowerImportedOwnedHost_Descriptor(obj) {
								if (!(obj instanceof Descriptor)) throw TypeError("Resource error: Not a valid \"Descriptor\" resource.");
								let handle = obj[symbolRscHandle];
								if (!handle) {
									let rep = (obj[symbolRscRep] ?? ++captureCnt4) >>> 0;
									captureTable4.set(rep, obj);
									handle = rscTableCreateOwn(HANDLE_INDEX_SPACES, handleTable4, rep);
								}
								return handle;
							}
						}),
						4,
						4
					], [
						_lowerFlatStringAny.bind(void 0, _jcoLowerStringContext),
						8,
						4
					]],
					size32: 12,
					align32: 4
				}),
				elemSize32: 12,
				elemAlign32: 4,
				typedArray: void 0
			})],
			hasResultPointer: !0,
			funcTypeIsAsync: !1,
			getCallbackFn: () => null,
			getPostReturnFn: () => null,
			isCancellable: !1,
			memoryIdx: 0,
			stringEncoding: "utf8",
			getMemoryFn: () => memory0,
			getReallocFn: () => realloc1,
			importFn: _trampoline23
		});
		({exports: exports0} = yield instantiateCore(yield module2));
		({exports: exports1} = yield instantiateCore(yield module0, {
			__proto__: null,
			"mtp:core/host-callbacks@0.2.0": {
				__proto__: null,
				"config-save": Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline0, !1), { _jcoMaySuspend: !1 }),
				"error-report": Object.assign(exports0[2], { _jcoMaySuspend: !1 }),
				"host-dispatch": Object.assign(exports0[0], { _jcoMaySuspend: !1 }),
				"trace-event": Object.assign(exports0[1], { _jcoMaySuspend: !1 })
			},
			wasi_snapshot_preview1: {
				__proto__: null,
				args_get: Object.assign(exports0[3], { _jcoMaySuspend: !1 }),
				args_sizes_get: Object.assign(exports0[4], { _jcoMaySuspend: !1 }),
				fd_close: Object.assign(exports0[5], { _jcoMaySuspend: !1 }),
				fd_seek: Object.assign(exports0[6], { _jcoMaySuspend: !1 }),
				fd_write: Object.assign(exports0[7], { _jcoMaySuspend: !1 }),
				proc_exit: Object.assign(exports0[8], { _jcoMaySuspend: !1 })
			}
		}));
		({exports: exports2} = yield instantiateCore(yield module1, {
			__proto__: null,
			__main_module__: {
				__proto__: null,
				cabi_realloc: Object.assign(exports1.cabi_realloc, { _jcoMaySuspend: !1 })
			},
			env: {
				__proto__: null,
				memory: exports1.memory
			},
			"wasi:cli/environment@0.2.2": {
				__proto__: null,
				"get-arguments": Object.assign(exports0[9], { _jcoMaySuspend: !1 })
			},
			"wasi:cli/exit@0.2.2": {
				__proto__: null,
				exit: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline9, !1), { _jcoMaySuspend: !1 })
			},
			"wasi:cli/stderr@0.2.2": {
				__proto__: null,
				"get-stderr": Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline6, !1), { _jcoMaySuspend: !1 })
			},
			"wasi:cli/stdin@0.2.2": {
				__proto__: null,
				"get-stdin": Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline7, !1), { _jcoMaySuspend: !1 })
			},
			"wasi:cli/stdout@0.2.2": {
				__proto__: null,
				"get-stdout": Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline8, !1), { _jcoMaySuspend: !1 })
			},
			"wasi:filesystem/preopens@0.2.2": {
				__proto__: null,
				"get-directories": Object.assign(exports0[19], { _jcoMaySuspend: !1 })
			},
			"wasi:filesystem/types@0.2.2": {
				__proto__: null,
				"[method]descriptor.append-via-stream": Object.assign(exports0[12], { _jcoMaySuspend: !1 }),
				"[method]descriptor.get-type": Object.assign(exports0[13], { _jcoMaySuspend: !1 }),
				"[method]descriptor.stat": Object.assign(exports0[14], { _jcoMaySuspend: !1 }),
				"[method]descriptor.write-via-stream": Object.assign(exports0[11], { _jcoMaySuspend: !1 }),
				"[resource-drop]descriptor": Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, _guardMayLeave(_jcoComponentMayLeaveContext, 0, trampoline2), !0), { _jcoMaySuspend: !1 }),
				"[resource-drop]directory-entry-stream": Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, _guardMayLeave(_jcoComponentMayLeaveContext, 0, trampoline1), !0), { _jcoMaySuspend: !1 }),
				"filesystem-error-code": Object.assign(exports0[10], { _jcoMaySuspend: !1 })
			},
			"wasi:io/error@0.2.2": {
				__proto__: null,
				"[resource-drop]error": Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, _guardMayLeave(_jcoComponentMayLeaveContext, 0, trampoline4), !0), { _jcoMaySuspend: !1 })
			},
			"wasi:io/streams@0.2.2": {
				__proto__: null,
				"[method]output-stream.blocking-flush": Object.assign(exports0[17], { _jcoMaySuspend: !1 }),
				"[method]output-stream.blocking-write-and-flush": Object.assign(exports0[18], { _jcoMaySuspend: !1 }),
				"[method]output-stream.check-write": Object.assign(exports0[15], { _jcoMaySuspend: !1 }),
				"[method]output-stream.write": Object.assign(exports0[16], { _jcoMaySuspend: !1 }),
				"[resource-drop]input-stream": Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, _guardMayLeave(_jcoComponentMayLeaveContext, 0, trampoline5), !0), { _jcoMaySuspend: !1 }),
				"[resource-drop]output-stream": Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, _guardMayLeave(_jcoComponentMayLeaveContext, 0, trampoline3), !0), { _jcoMaySuspend: !1 })
			}
		}));
		memory0 = exports1.memory;
		realloc0 = guardCannotLeave(_jcoThreadLookupContext, 0, (oldPtr, oldSize, align, newSize) => exports1.cabi_realloc(oldPtr, oldSize, align, newSize) >>> 0, !0);
		try {
			guardCannotLeave(_jcoThreadLookupContext, 0, WebAssembly.promising(exports1.cabi_realloc), !0);
		} catch {}
		realloc1 = guardCannotLeave(_jcoThreadLookupContext, 0, (oldPtr, oldSize, align, newSize) => exports2.cabi_import_realloc(oldPtr, oldSize, align, newSize) >>> 0, !0);
		try {
			guardCannotLeave(_jcoThreadLookupContext, 0, WebAssembly.promising(exports2.cabi_import_realloc), !0);
		} catch {}
		({exports: exports3} = yield instantiateCore(yield module3, {
			__proto__: null,
			"": {
				__proto__: null,
				$imports: exports0.$imports,
				0: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline10, !1), { _jcoMaySuspend: !1 }),
				1: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline11, !1), { _jcoMaySuspend: !1 }),
				10: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline14, !1), { _jcoMaySuspend: !1 }),
				11: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline15, !1), { _jcoMaySuspend: !1 }),
				12: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline16, !1), { _jcoMaySuspend: !1 }),
				13: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline17, !1), { _jcoMaySuspend: !1 }),
				14: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline18, !1), { _jcoMaySuspend: !1 }),
				15: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline19, !1), { _jcoMaySuspend: !1 }),
				16: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline20, !1), { _jcoMaySuspend: !1 }),
				17: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline21, !1), { _jcoMaySuspend: !1 }),
				18: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline22, !1), { _jcoMaySuspend: !1 }),
				19: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline23, !1), { _jcoMaySuspend: !1 }),
				2: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline12, !1), { _jcoMaySuspend: !1 }),
				3: Object.assign(exports2.args_get, { _jcoMaySuspend: !1 }),
				4: Object.assign(exports2.args_sizes_get, { _jcoMaySuspend: !1 }),
				5: Object.assign(exports2.fd_close, { _jcoMaySuspend: !1 }),
				6: Object.assign(exports2.fd_seek, { _jcoMaySuspend: !1 }),
				7: Object.assign(exports2.fd_write, { _jcoMaySuspend: !1 }),
				8: Object.assign(exports2.proc_exit, { _jcoMaySuspend: !1 }),
				9: Object.assign(_guardTrap(_jcoComponentRecordTrapContext, 0, trampoline13, !1), { _jcoMaySuspend: !1 })
			}
		}));
		postReturn0 = guardCannotLeave(_jcoThreadLookupContext, 0, exports1["cabi_post_mtp:core/bridge@0.2.0#load-plugin"], !1);
		try {
			guardCannotLeave(_jcoThreadLookupContext, 0, WebAssembly.promising(exports1["cabi_post_mtp:core/bridge@0.2.0#load-plugin"]), !1);
		} catch {}
		postReturn1 = guardCannotLeave(_jcoThreadLookupContext, 0, exports1["cabi_post_mtp:core/bridge@0.2.0#fire-event"], !1);
		try {
			guardCannotLeave(_jcoThreadLookupContext, 0, WebAssembly.promising(exports1["cabi_post_mtp:core/bridge@0.2.0#fire-event"]), !1);
		} catch {}
		postReturn2 = guardCannotLeave(_jcoThreadLookupContext, 0, exports1["cabi_post_mtp:core/bridge@0.2.0#call-function"], !1);
		try {
			guardCannotLeave(_jcoThreadLookupContext, 0, WebAssembly.promising(exports1["cabi_post_mtp:core/bridge@0.2.0#call-function"]), !1);
		} catch {}
		postReturn3 = guardCannotLeave(_jcoThreadLookupContext, 0, exports1["cabi_post_mtp:core/bridge@0.2.0#get-plugin-name"], !1);
		try {
			guardCannotLeave(_jcoThreadLookupContext, 0, WebAssembly.promising(exports1["cabi_post_mtp:core/bridge@0.2.0#get-plugin-name"]), !1);
		} catch {}
		postReturn4 = guardCannotLeave(_jcoThreadLookupContext, 0, exports1["cabi_post_mtp:core/bridge@0.2.0#get-config-fields"], !1);
		try {
			guardCannotLeave(_jcoThreadLookupContext, 0, WebAssembly.promising(exports1["cabi_post_mtp:core/bridge@0.2.0#get-config-fields"]), !1);
		} catch {}
		postReturn5 = guardCannotLeave(_jcoThreadLookupContext, 0, exports1["cabi_post_mtp:core/bridge@0.2.0#get-config-value"], !1);
		try {
			guardCannotLeave(_jcoThreadLookupContext, 0, WebAssembly.promising(exports1["cabi_post_mtp:core/bridge@0.2.0#get-config-value"]), !1);
		} catch {}
		postReturn6 = guardCannotLeave(_jcoThreadLookupContext, 0, exports1["cabi_post_mtp:core/bridge@0.2.0#get-global-value"], !1);
		try {
			guardCannotLeave(_jcoThreadLookupContext, 0, WebAssembly.promising(exports1["cabi_post_mtp:core/bridge@0.2.0#get-global-value"]), !1);
		} catch {}
		bridge020Init = exports1["mtp:core/bridge@0.2.0#init"];
		bridge020LoadPlugin = exports1["mtp:core/bridge@0.2.0#load-plugin"];
		bridge020FreePlugin = exports1["mtp:core/bridge@0.2.0#free-plugin"];
		bridge020SetPluginConfig = exports1["mtp:core/bridge@0.2.0#set-plugin-config"];
		bridge020RegisterHostFunction = exports1["mtp:core/bridge@0.2.0#register-host-function"];
		bridge020RegisterEvent = exports1["mtp:core/bridge@0.2.0#register-event"];
		bridge020FireEvent = exports1["mtp:core/bridge@0.2.0#fire-event"];
		bridge020CallFunction = exports1["mtp:core/bridge@0.2.0#call-function"];
		bridge020SetTracing = exports1["mtp:core/bridge@0.2.0#set-tracing"];
		bridge020GetPluginName = exports1["mtp:core/bridge@0.2.0#get-plugin-name"];
		bridge020GetConfigFields = exports1["mtp:core/bridge@0.2.0#get-config-fields"];
		bridge020GetConfigValue = exports1["mtp:core/bridge@0.2.0#get-config-value"];
		bridge020SetConfigValue = exports1["mtp:core/bridge@0.2.0#set-config-value"];
		bridge020GetGlobalValue = exports1["mtp:core/bridge@0.2.0#get-global-value"];
		bridge020SetGlobalValue = exports1["mtp:core/bridge@0.2.0#set-global-value"];
		bridge020ResetGlobals = exports1["mtp:core/bridge@0.2.0#reset-globals"];
		let bridge020 = {
			callFunction,
			fireEvent,
			freePlugin,
			getConfigFields,
			getConfigValue,
			getGlobalValue,
			getPluginName,
			init,
			loadPlugin,
			registerEvent,
			registerHostFunction,
			resetGlobals,
			setConfigValue,
			setGlobalValue,
			setPluginConfig,
			setTracing
		};
		return {
			_util: {
				stop: _stopInstance.bind(void 0, _jcoComponentStopContext),
				whenIdle: _whenIdle.bind(void 0, _jcoComponentIdleContext),
				isComponentError: (value) => value instanceof ComponentError
			},
			bridge: bridge020,
			"mtp:core/bridge@0.2.0": bridge020
		};
	})();
	let promise, resolve, reject;
	function normalizeInstantiationError(e) {
		if (WebAssembly !== void 0 && typeof WebAssembly.SuspendError == "function" && e instanceof WebAssembly.SuspendError) return new WebAssembly.RuntimeError("cannot block a synchronous task before returning");
		return e;
	}
	function runNext(value) {
		try {
			let done;
			do
				({value, done} = gen.next(value));
			while (!(value instanceof Promise) && !done);
			if (done) return resolve ? resolve(value) : value;
			promise ||= new Promise((_resolve, _reject) => (resolve = _resolve, reject = _reject));
			value.then(runNext, (e) => reject(normalizeInstantiationError(e)));
		} catch (e) {
			e = normalizeInstantiationError(e);
			if (reject) reject(e);
			else throw e;
		}
	}
	let maybeSyncReturn = runNext(null);
	return promise || maybeSyncReturn;
}
export const _util = {};
