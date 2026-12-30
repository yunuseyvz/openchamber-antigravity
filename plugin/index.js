// src/plugin/index.ts
import { isDeepStrictEqual as isDeepStrictEqual2 } from "node:util";

// node_modules/@agentclientprotocol/sdk/dist/schema/index.js
var AGENT_METHODS = {
  initialize: "initialize",
  authenticate: "authenticate",
  providers_list: "providers/list",
  providers_set: "providers/set",
  providers_disable: "providers/disable",
  session_new: "session/new",
  session_load: "session/load",
  session_set_mode: "session/set_mode",
  session_set_config_option: "session/set_config_option",
  session_prompt: "session/prompt",
  session_cancel: "session/cancel",
  mcp_message: "mcp/message",
  session_list: "session/list",
  session_delete: "session/delete",
  session_fork: "session/fork",
  session_resume: "session/resume",
  session_close: "session/close",
  logout: "logout",
  nes_start: "nes/start",
  nes_suggest: "nes/suggest",
  nes_accept: "nes/accept",
  nes_reject: "nes/reject",
  nes_close: "nes/close",
  document_did_open: "document/didOpen",
  document_did_change: "document/didChange",
  document_did_close: "document/didClose",
  document_did_save: "document/didSave",
  document_did_focus: "document/didFocus"
};
var CLIENT_METHODS = {
  session_request_permission: "session/request_permission",
  session_update: "session/update",
  fs_write_text_file: "fs/write_text_file",
  fs_read_text_file: "fs/read_text_file",
  terminal_create: "terminal/create",
  terminal_output: "terminal/output",
  terminal_release: "terminal/release",
  terminal_wait_for_exit: "terminal/wait_for_exit",
  terminal_kill: "terminal/kill",
  mcp_message: "mcp/message",
  elicitation_create: "elicitation/create",
  elicitation_complete: "elicitation/complete"
};
var PROTOCOL_METHODS = {
  cancel_request: "$/cancel_request"
};

// node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function joinValues(array, separator = "|") {
  return array.map((val) => stringifyPrimitive(val)).join(separator);
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}

class Cached {
  constructor(getter) {
    this._getter = getter;
    this._value = undefined;
  }
  get value() {
    const getter = this._getter;
    if (getter !== undefined) {
      this._value = getter();
      this._getter = undefined;
    }
    return this._value;
  }
}
function cached(getter) {
  return new Cached(getter);
}
function nullish(input) {
  return input === null || input === undefined;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = 4 * Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance)
    return 0;
  return ratio - roundedRatio;
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
function rawShape(def) {
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  return desc?.get ? desc.get.raw : desc?.value;
}
function sourceShape(schema) {
  return rawShape(schema._zod.def) ?? schema._zod.def.shape;
}
function deferProp(target, key, getter) {
  Object.defineProperty(target, key, {
    get() {
      const value = getter();
      assignProp(this, key, value);
      return value;
    },
    enumerable: true,
    configurable: true
  });
}
function putProp(target, key, value) {
  if (key in target)
    assignProp(target, key, value);
  else
    target[key] = value;
}
function mirrorShape(target, source, keys, wrap) {
  const raw = sourceShape(source);
  for (const key of keys) {
    const desc = Object.getOwnPropertyDescriptor(raw, key);
    if (!desc.enumerable)
      continue;
    if (desc.get) {
      deferProp(target, key, () => {
        const value = source._zod.def.shape[key];
        return wrap ? wrap(value, key) : value;
      });
    } else
      putProp(target, key, wrap ? wrap(desc.value, key) : desc.value);
  }
}
function mirrorProps(target, source) {
  for (const key of Reflect.ownKeys(source)) {
    const desc = Object.getOwnPropertyDescriptor(source, key);
    if (!desc.enumerable)
      continue;
    if (desc.get)
      deferProp(target, key, () => source[key]);
    else
      putProp(target, key, desc.value);
  }
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__ */ cached(() => {
  if (globalConfig.jitless) {
    return false;
  }
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === undefined)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  if (o instanceof Map)
    return new Map(o);
  if (o instanceof Set)
    return new Set(o);
  return o;
}
var propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== undefined) {
    if (params?.error !== undefined)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
function stringifyPrimitive(value) {
  if (typeof value === "bigint")
    return value.toString() + "n";
  if (typeof value === "string")
    return `"${value}"`;
  return `${value}`;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin !== undefined && shape[k]._zod.optout === "optional";
  });
}
var NUMBER_FORMAT_RANGES = /* @__PURE__ */ (() => ({
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-340282346638528860000000000000000000000, 340282346638528860000000000000000000000],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}))();
var BIGINT_FORMAT_RANGES = {
  int64: [/* @__PURE__ */ BigInt("-9223372036854775808"), /* @__PURE__ */ BigInt("9223372036854775807")],
  uint64: [/* @__PURE__ */ BigInt(0), /* @__PURE__ */ BigInt("18446744073709551615")]
};
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const newShape = {};
  mirrorShape(newShape, schema, maskedKeys(schema, mask));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function maskedKeys(schema, mask) {
  const raw = sourceShape(schema);
  const keys = [];
  for (const key of Reflect.ownKeys(mask)) {
    if (!Object.getOwnPropertyDescriptor(raw, key)?.enumerable) {
      throw new Error(`Unrecognized key: "${String(key)}"`);
    }
    if (mask[key])
      keys.push(key);
  }
  return keys;
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const omitted = new Set(maskedKeys(schema, mask));
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)).filter((key) => !omitted.has(key)));
  return clone(schema, mergeDefs(currDef, { shape: newShape, checks: [] }));
}
function extend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = sourceShape(schema);
    for (const key of Reflect.ownKeys(shape)) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== undefined) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function extended(schema, shape) {
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)));
  mirrorProps(newShape, shape);
  return newShape;
}
function safeExtend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  return clone(schema, mergeDefs(schema._zod.def, { shape: extended(schema, shape) }));
}
function merge(a, b) {
  if (!b?._zod?.def) {
    throw new Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
  }
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const newShape = {};
  mirrorShape(newShape, a, Reflect.ownKeys(sourceShape(a)));
  mirrorShape(newShape, b, Reflect.ownKeys(sourceShape(b)));
  const def = mergeDefs(a._zod.def, {
    shape: newShape,
    get catchall() {
      return b._zod.def.catchall;
    },
    checks: b._zod.def.checks ?? []
  });
  return clone(a, def);
}
function partial(Class, schema, mask, name = "partial") {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(`.${name}() cannot be used on object schemas containing refinements`);
  }
  const selected = mask ? new Set(maskedKeys(schema, mask)) : undefined;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), Class && ((value, key) => selected && !selected.has(key) ? value : new Class({ type: "optional", innerType: value })));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape, checks: [] }));
}
function required(Class, schema, mask) {
  const selected = mask ? new Set(maskedKeys(schema, mask)) : undefined;
  const newShape = {};
  mirrorShape(newShape, schema, Reflect.ownKeys(sourceShape(schema)), (value, key) => selected && !selected.has(key) ? value : new Class({ type: "nonoptional", innerType: value }));
  return clone(schema, mergeDefs(schema._zod.def, { shape: newShape }));
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a;
    (_a = iss).path ?? (_a.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function sizeCaps(defChecks) {
  const caps = [];
  for (const ch of defChecks ?? []) {
    const d = ch._zod.def;
    if (!/_(length|size)$|_equals$/.test(d.check))
      break;
    const max = d.maximum ?? d.length ?? d.size;
    if (max >= 0)
      caps.push([max, ch]);
  }
  return caps;
}
function attachSchema(issues, start, inst) {
  var _a;
  for (let i = start;i < issues.length; i++) {
    (_a = issues[i]).schema ?? (_a.schema = inst);
  }
}
function finalizeIssue(iss, ctx, config) {
  var _a;
  const traits = iss.inst?._zod?.traits;
  if (traits?.has("$ZodType")) {
    if (traits.has("$ZodCheck"))
      (_a = iss).schema ?? (_a.schema = iss.inst);
    else
      iss.schema = iss.inst;
  }
  const schemaError = iss.schema !== iss.inst ? iss.schema?._zod.def?.error : undefined;
  const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(schemaError?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
  const full = {};
  for (const k of Object.keys(iss)) {
    if (k === "inst" || k === "schema" || k === "continue" || k === "input" || k === "__proto__")
      continue;
    full[k] = iss[k];
  }
  full.path ?? (full.path = []);
  full.message = message;
  if (ctx?.reportInput) {
    full.input = iss.input;
  }
  return full;
}
var highSurrogate = /[\uD800-\uDBFF]/;
function codePointLength(str) {
  const units = str.length;
  if (!highSurrogate.test(str))
    return units;
  let count = units;
  for (let i = 0;i < units - 1; i++) {
    if ((str.charCodeAt(i) & 64512) === 55296 && (str.charCodeAt(i + 1) & 64512) === 56320) {
      count--;
      i++;
    }
  }
  return count;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function parsedType(data) {
  const t = typeof data;
  switch (t) {
    case "number": {
      return Number.isNaN(data) ? "nan" : "number";
    }
    case "object": {
      if (data === null) {
        return "null";
      }
      if (Array.isArray(data)) {
        return "array";
      }
      const obj = data;
      if (obj && Object.getPrototypeOf(obj) !== Object.prototype && "constructor" in obj && obj.constructor) {
        return obj.constructor.name;
      }
    }
  }
  return t;
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}
function members(proto, table) {
  for (const key in table) {
    const desc = Object.getOwnPropertyDescriptor(table, key);
    if (desc.get)
      Object.defineProperty(proto, key, { ...desc, enumerable: false });
    else
      defineBound(proto, key, desc.value);
  }
}
function own(inst, key, value, enumerable = true) {
  Object.defineProperty(inst, key, { configurable: true, writable: true, enumerable, value });
  return value;
}
function hide(inst, key, value) {
  return own(inst, key, value, false);
}
function derived(computes, table) {
  for (const key in computes) {
    const compute = computes[key];
    Object.defineProperty(table, key, {
      configurable: true,
      enumerable: true,
      get() {
        return own(this, key, compute(this));
      },
      set(value) {
        own(this, key, value);
      }
    });
  }
  return table;
}
function defineBound(proto, key, fn) {
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      return this == null ? fn : own(this, key, fn.bind(this));
    },
    set(value) {
      own(this, key, value);
    }
  });
}
function claim(inst, sentinel) {
  const proto = Object.getPrototypeOf(inst);
  return sentinel in proto ? undefined : proto;
}
var installing;
var broke = false;
var breaker = {
  configurable: true,
  get() {
    broke = true;
    return;
  }
};
function defineLazyInternal(inst, key, compute) {
  const proto = Object.getPrototypeOf(inst._zod);
  if (key in proto && installing !== inst._zod) {
    installing = undefined;
    return;
  }
  installing = inst._zod;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      Object.defineProperty(this, key, breaker);
      const outer = broke;
      broke = false;
      try {
        const value = compute(this);
        if (broke)
          delete this[key];
        else
          Object.defineProperty(this, key, { configurable: true, writable: true, value });
        broke = broke || outer;
        return value;
      } catch (err) {
        delete this[key];
        broke = broke || outer;
        throw err;
      }
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, value });
    }
  });
}
function installLazyProp(inst, key, make, enumerable) {
  const proto = claim(inst, key);
  if (!proto)
    return;
  Object.defineProperty(proto, key, {
    configurable: true,
    get() {
      const desc = { configurable: true, writable: true, enumerable, value: undefined };
      Object.defineProperty(this, key, desc);
      desc.value = make(this);
      Object.defineProperty(this, key, desc);
      return desc.value;
    },
    set(value) {
      Object.defineProperty(this, key, { configurable: true, writable: true, enumerable, value });
    }
  });
}
var CONSTANT_CATCH = "~constantCatch";
function constantCatch(value) {
  const fn = () => value;
  fn[CONSTANT_CATCH] = true;
  return fn;
}

// node_modules/zod/v4/core/core.js
var _a;
var NEVER = /* @__PURE__ */ Object.freeze({
  status: "aborted"
});
var _zodDesc = { value: undefined, enumerable: false };
var _E = "captureStackTrace" in Error ? Error : null;
function newError(Definition) {
  const E = _E;
  if (E) {
    const saved = E.stackTraceLimit;
    if (typeof saved === "number") {
      try {
        E.stackTraceLimit = 0;
      } catch {
        _E = null;
        return new Definition;
      }
      try {
        return new Definition;
      } finally {
        E.stackTraceLimit = saved;
      }
    }
  }
  return new Definition;
}
function $constructor(name, initializer, proto, params) {
  const zodProto = {};
  function Internals(def) {
    this.def = def;
    this.constr = _;
    this.traits = new Set;
  }
  Internals.prototype = zodProto;
  const protoMembers = proto;
  const initialized = protoMembers && new WeakSet;
  function init(inst, def) {
    if (!inst._zod) {
      _zodDesc.value = new Internals(def);
      try {
        Object.defineProperty(inst, "_zod", _zodDesc);
      } finally {
        _zodDesc.value = undefined;
      }
    } else if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer(inst, def);
    if (initialized) {
      const own = Object.getPrototypeOf(inst);
      const ctorProto = inst._zod.constr.prototype;
      let up = own;
      while (up && up !== ctorProto)
        up = Object.getPrototypeOf(up);
      const target = up ?? own;
      if (!initialized.has(target)) {
        initialized.add(target);
        members(target, protoMembers);
      }
    }
    const proto = _.prototype;
    for (const k in proto) {
      if (!Object.prototype.hasOwnProperty.call(proto, k))
        continue;
      if (!(k in inst)) {
        inst[k] = proto[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;

  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    const inst = params?.Parent ? newError(Definition) : this;
    init(inst, def);
    const deferred = inst._zod.deferred;
    if (deferred) {
      for (const fn of deferred) {
        fn();
      }
      inst._zod.deferred = undefined;
    }
    const pp = globalThis.__zod_globalConfig?.postProcessor;
    if (pp)
      pp(inst);
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
class $ZodAsyncError extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
}

class $ZodEncodeError extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
}
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}
// node_modules/zod/v4/core/errors.js
function _getMessage() {
  const internals = this._zod;
  internals.message ?? (internals.message = JSON.stringify(internals.def, jsonStringifyReplacer, 2));
  return internals.message;
}
function _setMessage(value) {
  this._zod.message = value;
}
var _messageDesc = {
  get: _getMessage,
  set: _setMessage,
  enumerable: true,
  configurable: true
};
var _issuesDesc = { value: undefined, enumerable: false };
var _installedToString = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  _issuesDesc.value = def;
  Object.defineProperty(inst, "issues", _issuesDesc);
  _issuesDesc.value = undefined;
  Object.defineProperty(inst, "message", _messageDesc);
  const proto = Object.getPrototypeOf(inst);
  if (!_installedToString.has(proto)) {
    _installedToString.add(proto);
    Object.defineProperty(proto, "toString", {
      configurable: true,
      enumerable: false,
      get() {
        const value = () => this.message;
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
        return value;
      },
      set(value) {
        Object.defineProperty(this, "toString", { value, configurable: true, writable: true });
      }
    });
  }
};
var $ZodError = $constructor("$ZodError", initializer);
var $ZodRealError = $constructor("$ZodError", initializer, undefined, {
  Parent: Error
});
function node(obj, key, make) {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    if (key === "__proto__") {
      Object.defineProperty(obj, key, { value: make(), writable: true, enumerable: true, configurable: true });
    } else {
      obj[key] = make();
    }
  }
  return obj[key];
}
function flattenError(error, mapper = (issue) => issue.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error.issues) {
    if (sub.path.length > 0) {
      node(fieldErrors, sub.path[0], () => []).push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error, mapper = (issue) => issue.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error, path = []) => {
    for (const issue of error.issues) {
      if (issue.code === "invalid_union" && issue.errors.length) {
        issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
      } else if (issue.code === "invalid_key") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else if (issue.code === "invalid_element") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else {
        const fullpath = [...path, ...issue.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (el === "_errors") {
              if (terminal)
                curr._errors.push(mapper(issue));
              i++;
              continue;
            }
            if (!Object.prototype.hasOwnProperty.call(curr, el)) {
              Object.defineProperty(curr, el, {
                value: { _errors: [] },
                enumerable: true,
                writable: true,
                configurable: true
              });
            }
            const node = curr[el];
            if (terminal) {
              node._errors.push(mapper(issue));
            }
            curr = node;
            i++;
          }
        }
      }
    }
  };
  processError(error);
  return fieldErrors;
}

// node_modules/zod/v4/core/parse.js
function finalizeParams(callee, params) {
  return { callee: params?.callee ?? callee, Err: params?.Err };
}
var _parse = (_Err) => {
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
    const result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise) {
      throw new $ZodAsyncError;
    }
    if (result.issues.length) {
      const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, _params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _parseAsync = (_Err) => {
  const fn = async (schema, value, _ctx, params) => {
    const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
    let result = schema._zod.run({ value, issues: [] }, ctx);
    if (result instanceof Promise)
      result = await result;
    if (result.issues.length) {
      const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
      captureStackTrace(e, params?.callee ?? fn);
      throw e;
    }
    return result.value;
  };
  return fn;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
function failure(Err, issues, ctx) {
  let error;
  return {
    success: false,
    get error() {
      if (!error) {
        error = new Err(issues.map((iss) => finalizeIssue(iss, ctx, config())));
        issues = undefined;
        ctx = undefined;
      }
      return error;
    },
    set error(e) {
      error = e;
      issues = undefined;
      ctx = undefined;
    }
  };
}
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? failure(_Err, result.issues, ctx) : { success: true, data: result.value };
};
var COMPILE_INVALID = /* @__PURE__ */ Symbol.for("zod.compile.invalid");
var COMPILE_FALLBACK = /* @__PURE__ */ Symbol.for("zod.compile.fallback");
var validate = (schema, value, _ctx) => {
  const validator = schema._zod.bag.validator;
  if (validator !== undefined) {
    if (validator(value) !== COMPILE_INVALID)
      return true;
    if (validator.definite === true && _ctx === undefined)
      return false;
  }
  return validateFallback(schema, value, _ctx);
};
function validateFallback(schema, value, _ctx) {
  const ctx = _ctx ? { ..._ctx, async: false, abortEarly: true } : { async: false, abortEarly: true };
  const fallbackRun = schema._zod.bag.fallbackRun;
  let result;
  if (fallbackRun) {
    ctx[COMPILE_FALLBACK] = true;
    result = fallbackRun({ value, issues: [] }, ctx);
  } else {
    result = schema._zod.run({ value, issues: [] }, ctx);
  }
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length === 0;
}
var validateAsync = async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true, abortEarly: true } : { async: true, abortEarly: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length === 0;
};
var _encode = (_Err) => {
  const parse = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return parse(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decode = (_Err) => {
  const parse = _parse(_Err);
  const fn = (schema, value, _ctx, _params) => {
    return parse(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _encodeAsync = (_Err) => {
  const parseAsync = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
    return await parseAsync(schema, value, ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _decodeAsync = (_Err) => {
  const parseAsync = _parseAsync(_Err);
  const fn = async (schema, value, _ctx, _params) => {
    return await parseAsync(schema, value, _ctx, finalizeParams(fn, _params));
  };
  return fn;
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
// node_modules/zod/v4/core/regexes.js
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
function nanoidOfLength(length) {
  return new RegExp(`^[a-zA-Z0-9_-]{${length}}$`);
}
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
var uuid = (version) => {
  if (!version)
    return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
var email = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji = `^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$`;
function emoji() {
  return new RegExp(_emoji, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
function anchor(source) {
  return new RegExp(`^${source}$`);
}
var date = /* @__PURE__ */ anchor(dateSource);
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : args.seconds ? `${hhmm}:[0-5]\\d(?:\\.\\d+)?` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const opts = ["Z"];
  if (args.offset)
    opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const qualified = `${timeSource({ precision: args.precision, seconds: true })}(?:${opts.join("|")})`;
  const timeRegex = args.local ? `${qualified}|${timeSource({ precision: args.precision })}` : qualified;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var anyString = /^[\s\S]{0,}$/;
var integer = /^-?\d+$/;
var number = /^-?\d+(?:\.\d+)?$/;
var boolean = /^(?:true|false)$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;

// node_modules/zod/v4/core/checks.js
var $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
  var _a;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a = inst._zod).onattach ?? (_a.onattach = []);
});
var _whenHasLength = (payload) => {
  const val = payload.value;
  return !nullish(val) && val.length !== undefined;
};
var numericOriginMap = {
  number: "number",
  bigint: "bigint",
  object: "date"
};
var $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_big",
      maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
      return;
    }
    payload.issues.push({
      origin: numericOriginMap[typeof payload.value] ?? origin,
      code: "too_small",
      minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    if (typeof payload.value !== typeof def.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    const isMultiple = typeof payload.value === "bigint" ? def.value !== BigInt(0) && payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0;
    if (isMultiple)
      return;
    payload.issues.push({
      origin: typeof payload.value,
      code: "not_multiple_of",
      divisor: def.value,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  def.format = def.format || "float64";
  const isInt = def.format?.includes("int");
  const origin = isInt ? "int" : "number";
  const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (isInt) {
      if (!Number.isInteger(input)) {
        payload.issues.push({
          expected: origin,
          format: def.format,
          code: "invalid_type",
          continue: false,
          input,
          inst
        });
        return;
      }
      if (!Number.isSafeInteger(input)) {
        if (input > 0) {
          payload.issues.push({
            input,
            code: "too_big",
            maximum: Number.MAX_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        } else {
          payload.issues.push({
            input,
            code: "too_small",
            minimum: Number.MIN_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        }
        return;
      }
    }
    if (input < minimum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_small",
        minimum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
    if (input > maximum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_big",
        maximum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units > def.maximum ? codePointLength(input) : units;
    if (length <= def.maximum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.minimum && units < def.minimum * 2 ? codePointLength(input) : units;
    if (length >= def.minimum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = _whenHasLength);
  inst._zod.check = (payload) => {
    const input = payload.value;
    const units = input.length;
    const length = typeof input === "string" && units >= def.length && units <= def.length * 2 ? codePointLength(input) : units;
    if (length === def.length)
      return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({
      origin,
      ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
  var _a, _b;
  $ZodCheck.init(inst, def);
  if (def.pattern)
    (_a = inst._zod).check ?? (_a.check = (payload) => {
      def.pattern.lastIndex = 0;
      if (def.pattern.test(payload.value))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: def.format,
        input: payload.value,
        ...def.pattern ? { pattern: def.pattern.toString() } : {},
        inst,
        continue: !def.abort
      });
    });
  else
    (_b = inst._zod).check ?? (_b.check = () => {});
});
var $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: payload.value,
      pattern: def.pattern.toString(),
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
  def.pattern ?? (def.pattern = lowercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
  def.pattern ?? (def.pattern = uppercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
  $ZodCheck.init(inst, def);
  const escapedRegex = escapeRegex(def.includes);
  const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position},}${escapedRegex}` : escapedRegex);
  def.pattern = pattern;
  inst._zod.check = (payload) => {
    if (payload.value.includes(def.includes, def.position))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: def.includes,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.startsWith(def.prefix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: def.prefix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.check = (payload) => {
    if (payload.value.endsWith(def.suffix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: def.suffix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});

// node_modules/zod/v4/core/doc.js
class Doc {
  constructor(args = [], closed = {}) {
    this.content = [];
    this.indent = 0;
    this.args = args;
    this.closed = closed;
  }
  indented(fn) {
    this.indent += 1;
    try {
      fn(this);
    } finally {
      this.indent -= 1;
    }
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split(`
`).filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const content = this?.content ?? [``];
    const factory = new F(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {
${content.join(`
`)}
};`);
    return factory(...Object.values(this.closed));
  }
}

// node_modules/zod/v4/core/versions.js
var version = {
  major: 4,
  minor: 6,
  patch: 7
};

// node_modules/zod/v4/core/schemas.js
var $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
  var _a;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const defChecks = inst._zod.def.checks;
  const checks = inst._zod.traits.has("$ZodCheck") ? [inst, ...defChecks ?? []] : defChecks?.length ? [...defChecks] : [];
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks, ctx) => {
      if (payload.memo)
        return payload;
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks) {
        if (ch._zod.def.when) {
          if (explicitlyAborted(payload))
            continue;
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun)
            continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError;
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              return;
            attachSchema(payload.issues, currLen, inst);
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen)
            continue;
          attachSchema(payload.issues, currLen, inst);
          if (!isAborted)
            isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary) => {
            return handleCanaryResult(canary, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return result.then((result) => runChecks(result, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
}, {
  get "~standard"() {
    return hide(this, "~standard", standardProps(this));
  },
  set "~standard"(value) {
    own(this, "~standard", value);
  }
});
var toStandardResult = (r, ctx) => r.issues.length ? { issues: r.issues.map((iss) => finalizeIssue(iss, ctx, config())) } : { value: r.value };
async function validateAsync2(inst, value) {
  const ctx = { async: true };
  return toStandardResult(await inst._zod.run({ value, issues: [] }, ctx), ctx);
}
function standardProps(inst) {
  return {
    validate: (value) => {
      const ctx = { async: false };
      try {
        const r = inst._zod.run({ value, issues: [] }, ctx);
        if (!(r instanceof Promise))
          return toStandardResult(r, ctx);
      } catch (_) {}
      return validateAsync2(inst, value);
    },
    vendor: "zod",
    version: 1
  };
}
var $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = def.pattern ?? anyString;
  inst._zod.parse = (payload, _) => {
    if (def.coerce)
      try {
        payload.value = String(payload.value);
      } catch (_) {}
    if (typeof payload.value === "string")
      return payload;
    payload.issues.push({
      expected: "string",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  $ZodString.init(inst, def);
});
var $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
  def.pattern ?? (def.pattern = guid);
  $ZodStringFormat.init(inst, def);
});
var $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
  if (def.version) {
    const versionMap = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    };
    const v = versionMap[def.version];
    if (v === undefined)
      throw new Error(`Invalid UUID version: "${def.version}"`);
    def.pattern ?? (def.pattern = uuid(v));
  } else
    def.pattern ?? (def.pattern = uuid());
  $ZodStringFormat.init(inst, def);
});
var $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
  def.pattern ?? (def.pattern = email);
  $ZodStringFormat.init(inst, def);
});
var URL_BAD_FORMAT = 1;
var URL_UNPARSEABLE = 2;
function canParseURL(input) {
  try {
    if (typeof URL !== "undefined" && typeof URL.canParse === "function")
      return URL.canParse(input);
    new URL(input);
    return true;
  } catch {
    return false;
  }
}
function validateURL(trimmed, def) {
  if (!("normalize" in def) && !("hostname" in def) && !("protocol" in def)) {
    return canParseURL(trimmed) || URL_UNPARSEABLE;
  }
  return parseURLObject(trimmed, def);
}
function parseURLObject(trimmed, def) {
  if (!def.normalize && def.protocol?.source === httpProtocol.source && !/^https?:\/\//i.test(trimmed)) {
    return URL_BAD_FORMAT;
  }
  try {
    if (typeof URL !== "undefined") {
      const URLStatic = URL;
      if (typeof URLStatic.parse === "function")
        return URLStatic.parse(trimmed) ?? URL_UNPARSEABLE;
    }
    return new URL(trimmed);
  } catch {
    return URL_UNPARSEABLE;
  }
}
var asciiTabOrNewline = /[\t\n\r]/g;
function stripTabAndNewline(value) {
  return value.replace(asciiTabOrNewline, "");
}
function urlHostnameOk(url, hostname) {
  hostname.lastIndex = 0;
  return hostname.test(url.hostname);
}
function urlProtocolOk(url, protocol) {
  protocol.lastIndex = 0;
  return protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol);
}
var $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    try {
      const trimmed = payload.value.trim();
      const url = validateURL(trimmed, def);
      if (url === URL_BAD_FORMAT) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid URL format",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url === URL_UNPARSEABLE) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          input: payload.value,
          inst,
          continue: !def.abort
        });
        return;
      }
      if (url === true) {
        payload.value = stripTabAndNewline(trimmed);
        return;
      }
      if (def.hostname && !urlHostnameOk(url, def.hostname)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid hostname",
          pattern: def.hostname.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      if (def.protocol && !urlProtocolOk(url, def.protocol)) {
        payload.issues.push({
          code: "invalid_format",
          format: "url",
          note: "Invalid protocol",
          pattern: def.protocol.source,
          input: payload.value,
          inst,
          continue: !def.abort
        });
      }
      payload.value = def.normalize ? url.href : stripTabAndNewline(trimmed);
      return;
    } catch (_) {
      payload.issues.push({
        code: "invalid_format",
        format: "url",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
  def.pattern ?? (def.pattern = emoji());
  $ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
  if (def.length !== undefined && (!Number.isInteger(def.length) || def.length < 1))
    throw new Error(`Invalid nanoid length: ${def.length}`);
  def.pattern ?? (def.pattern = def.length === undefined ? nanoid : nanoidOfLength(def.length));
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
  def.pattern ?? (def.pattern = cuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
  def.pattern ?? (def.pattern = cuid2);
  $ZodStringFormat.init(inst, def);
});
var $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
  def.pattern ?? (def.pattern = ulid);
  $ZodStringFormat.init(inst, def);
});
var $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
  def.pattern ?? (def.pattern = xid);
  $ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
  def.pattern ?? (def.pattern = ksuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
  def.pattern ?? (def.pattern = datetime(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
  def.pattern ?? (def.pattern = date);
  $ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
  def.pattern ?? (def.pattern = time(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
  def.pattern ?? (def.pattern = duration);
  $ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
  def.pattern ?? (def.pattern = ipv4);
  $ZodStringFormat.init(inst, def);
});
var ipv6Alphabet = /^[0-9a-fA-F:.]+$/;
function isValidIPv6(value) {
  if (!ipv6Alphabet.test(value))
    return false;
  return canParseURL(`http://[${value}]`);
}
var $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
  def.pattern ?? (def.pattern = ipv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidIPv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "ipv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv4);
  $ZodStringFormat.init(inst, def);
});
function isValidCIDRv6(value) {
  const parts = value.split("/");
  if (parts.length !== 2)
    return false;
  const [address, prefix] = parts;
  if (!prefix)
    return false;
  const prefixNum = Number(prefix);
  if (`${prefixNum}` !== prefix)
    return false;
  if (prefixNum < 0 || prefixNum > 128)
    return false;
  return isValidIPv6(address);
}
var $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (!isValidCIDRv6(payload.value)) {
      payload.issues.push({
        code: "invalid_format",
        format: "cidrv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
function isValidBase64(data) {
  if (data === "")
    return true;
  if (/\s/.test(data))
    return false;
  if (data.length % 4 !== 0)
    return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
var base64Charset = /^[0-9a-zA-Z+/]*={0,2}$/;
var $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
  def.pattern ?? (def.pattern = base64Charset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var base64urlCharset = /^[A-Za-z0-9_-]*$/;
function isValidBase64URL(data) {
  if (!base64urlCharset.test(data))
    return false;
  const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return isValidBase64(padded);
}
var $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
  def.pattern ?? (def.pattern = base64urlCharset);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidBase64URL(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
  def.pattern ?? (def.pattern = e164);
  $ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3)
      return false;
    const [header] = tokensParts;
    if (!header)
      return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
      return false;
    if (!parsedHeader.alg)
      return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
      return false;
    return true;
  } catch {
    return false;
  }
}
var $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidJWT(payload.value, def.alg))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = number;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Number(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
      return payload;
    }
    const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? String(input) : undefined : undefined;
    payload.issues.push({
      expected: "number",
      code: "invalid_type",
      input,
      inst,
      ...received ? { received } : {}
    });
    return payload;
  };
});
var $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
  $ZodCheckNumberFormat.init(inst, def);
  $ZodNumber.init(inst, def);
});
var $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = boolean;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Boolean(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "boolean")
      return payload;
    payload.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    payload.issues.push({
      expected: "never",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
function capSize(inst, size) {
  const caps = sizeCaps(inst._zod.def.checks);
  if (!caps.length)
    return;
  const cap = Math.min(...caps.map((c) => c[0]));
  const parse = inst._zod.parse;
  inst._zod.parse = (payload, ctx) => {
    const n = size(payload.value);
    if (n > cap && !ctx?.skipChecks && ctx?.direction !== "backward") {
      for (const [max, ch] of sizeCaps(inst._zod.def.checks)) {
        if (n > max && ch._zod.def.when(payload)) {
          const start = payload.issues.length;
          ch._zod.check(payload);
          payload.issues[start].continue = false;
          attachSchema(payload.issues, start, inst);
          return payload;
        }
      }
    }
    return parse(payload, ctx);
  };
}
var arraySize = (input) => Array.isArray(input) ? input.length : -1;
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        expected: "array",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo ? memo.alloc(inst, payload, Array(input.length), ctx) : Array(input.length);
    const proms = [];
    const abortEarly = ctx?.abortEarly;
    for (let i = 0;i < input.length; i++) {
      const item = input[i];
      const result = def.element._zod.run({
        value: item,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result) => handleArrayResult(result, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
        if (abortEarly && result.issues.length !== 0 && aborted(result))
          break;
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
  capSize(inst, arraySize);
});
function handlePropertyResult(result, final, key, input, optin, optout) {
  const isPresent = key in input;
  const isOptionalOut = optout === "optional";
  if (!isPresent && isOptionalOut && optin === "optional") {
    return;
  }
  if (result.issues.length) {
    if (optin !== undefined && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && optin === undefined) {
    if (!result.issues.length) {
      final.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: undefined,
        path: [key]
      });
    }
    return;
  }
  if (result.value === undefined) {
    if (isPresent || optin === "defaulted" && !isOptionalOut) {
      final.value[key] = undefined;
    }
  } else {
    final.value[key] = result.value;
  }
}
var NO_SYMBOL_KEYS = [];
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  const ownSymbols = Object.getOwnPropertySymbols(def.shape);
  const symbolKeys = ownSymbols.length ? ownSymbols : NO_SYMBOL_KEYS;
  const allKeys = symbolKeys.length ? [...keys, ...symbolKeys] : keys;
  for (const k of allKeys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${String(k)}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return {
    ...def,
    allKeys,
    symbolKeys,
    keySet: new Set(keys),
    numKeys: keys.length,
    optionalKeys: new Set(okeys)
  };
}
function handleCatchall(proms, input, payload, ctx, def, inst, abortEarly) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const optin = _catchall.optin;
  const optout = _catchall.optout;
  let seen = 0;
  for (const key in input) {
    if (abortEarly && payload.issues.length !== seen) {
      if (aborted(payload, seen))
        break;
      seen = payload.issues.length;
    }
    if (keySet.has(key))
      continue;
    if (key === "__proto__") {
      if (t === "never")
        unrecognized.push(key);
      continue;
    }
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
    } else {
      handlePropertyResult(r, payload, key, input, optin, optout);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({
      code: "unrecognized_keys",
      keys: unrecognized,
      input,
      inst,
      continue: true
    });
  }
  if (!proms.length)
    return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
var $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
  $ZodType.init(inst, def);
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  const sh = desc?.get ? desc.get.raw : def.shape ?? {};
  if (sh) {
    const get = () => {
      const newSh = { ...sh };
      Object.defineProperty(def, "shape", { value: newSh });
      get.raw = newSh;
      return newSh;
    };
    get.raw = sh;
    Object.defineProperty(def, "shape", { get });
  }
  const _normalized = cached(() => normalizeDef(def));
  defineLazyInternal(inst, "propValues", (zod) => {
    const shape = zod.def.shape;
    const propValues = {};
    for (const key in shape) {
      const field = shape[key]._zod;
      if (field.values) {
        if (!Object.prototype.hasOwnProperty.call(propValues, key)) {
          assignProp(propValues, key, new Set);
        }
        for (const v of field.values)
          propValues[key].add(v);
        if (field.optin !== undefined)
          propValues[key].add(undefined);
      }
    }
    return propValues;
  });
  const isObject2 = isObject;
  const catchall = def.catchall;
  let value;
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
    const proms = [];
    const shape = value.shape;
    const abortEarly = ctx?.abortEarly;
    let seen = payload.issues.length;
    for (const key of value.allKeys) {
      if (abortEarly && payload.issues.length !== seen) {
        if (aborted(payload, seen))
          break;
        seen = payload.issues.length;
      }
      if (key === "__proto__")
        continue;
      const el = shape[key];
      const optin = el._zod.optin;
      const optout = el._zod.optout;
      const r = el._zod.run({ value: input[key], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, optin, optout)));
      } else {
        handlePropertyResult(r, payload, key, input, optin, optout);
      }
    }
    if (!catchall) {
      return proms.length ? Promise.all(proms).then(() => payload) : payload;
    }
    return handleCatchall(proms, input, payload, ctx, _normalized.value, inst, abortEarly === true);
  };
});
var $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
  $ZodObject.init(inst, def);
  const superParse = inst._zod.parse;
  const _normalized = cached(() => normalizeDef(def));
  const memo = globalConfig.memoizer;
  const generateFastpass = (shape) => {
    const normalized = _normalized.value;
    const syms = normalized.symbolKeys;
    const doc = new Doc(["payload", "ctx"], { shape, inst, memo, syms });
    const parseStr = (k) => `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
    const prefixStr = (id, k) => `
          let ${id}_ab = false;
          for (let i = 0; i < ${id}.issues.length; i++) {
            const iss = ${id}.issues[i];
            iss.path = iss.path ? [${k}, ...iss.path] : [${k}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${id}_ab = true;
          }
          if (${id}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
    doc.write(`const input = payload.value;`);
    const ids = Object.create(null);
    let counter = 0;
    for (const key of normalized.allKeys) {
      ids[key] = `key_${counter++}`;
    }
    doc.write(memo ? `const newResult = memo.alloc(inst, payload, {}, ctx);` : `const newResult = {};`);
    for (const key of normalized.allKeys) {
      if (key === "__proto__")
        continue;
      const id = ids[key];
      const k = typeof key === "symbol" ? `syms[${syms.indexOf(key)}]` : esc(key);
      const isPresent = `${k} in input`;
      const schema = shape[key];
      const optin = schema?._zod?.optin;
      const isOptionalIn = optin !== undefined;
      const isOptionalOut = schema?._zod?.optout === "optional";
      doc.write(`const ${id} = ${parseStr(k)};`);
      if (isOptionalIn && isOptionalOut) {
        const assign = optin === "optional" ? `${id}_present` : `${id}.value !== undefined || ${id}_present`;
        doc.write(`
        const ${id}_present = ${isPresent};
        if (!${id}.issues.length || ${id}_present) {
          if (${id}.issues.length) {${prefixStr(id, k)}
          }

          if (${assign}) {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
      } else if (!isOptionalIn) {
        doc.write(`
        const ${id}_present = ${isPresent};
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${id}_present) {
          newResult[${k}] = ${id}.value;
        }

      `);
      } else {
        doc.write(`
        if (${id}.issues.length) {${prefixStr(id, k)}
        }
      `);
        if (optin === "defaulted") {
          doc.write(`newResult[${k}] = ${id}.value;`);
        } else {
          doc.write(`
        if (${id}.value !== undefined || ${isPresent}) {
          newResult[${k}] = ${id}.value;
        }
      `);
        }
      }
    }
    doc.write(`payload.value = newResult;`);
    doc.write(`return payload;`);
    return doc.compile();
  };
  let fastpass;
  const isObject2 = isObject;
  const jit = !globalConfig.jitless;
  const allowsEval2 = allowsEval;
  const fastEnabled = jit && allowsEval2.value;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
      if (!fastpass)
        fastpass = generateFastpass(def.shape);
      payload = fastpass(payload, ctx);
      if (!catchall)
        return payload;
      return handleCatchall([], input, payload, ctx, value, inst, ctx?.abortEarly === true);
    }
    return superParse(payload, ctx);
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
var $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.options.some((o) => o._zod.optin === "defaulted") ? "defaulted" : zod.def.options.some((o) => o._zod.optin !== undefined) ? "optional" : undefined);
  defineLazyInternal(inst, "optout", (zod) => zod.def.options.some((o) => o._zod.optout === "optional") ? "optional" : undefined);
  defineLazyInternal(inst, "values", (zod) => {
    if (zod.def.options.every((o) => o._zod.values)) {
      return new Set(zod.def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    if (zod.def.options.every((o) => o._zod.pattern)) {
      const patterns = zod.def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return;
  });
  const first = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first) {
      return first(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0)
          return result;
        results.push(result);
      }
    }
    if (!async)
      return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results) => {
      return handleUnionResults(results, payload, inst, ctx);
    });
  };
});
var $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left, right]) => {
        return handleIntersectionResults(payload, left, right);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    if (Object.prototype.hasOwnProperty.call(newObj, "__proto__"))
      delete newObj.__proto__;
    for (const key of sharedKeys) {
      if (key === "__proto__")
        continue;
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0;index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = new Map;
  let unrecIssue;
  const keyIssues = new Map;
  const collect = (iss, side) => {
    let keys;
    if (iss.code === "unrecognized_keys" && !iss.path?.length) {
      unrecIssue ?? (unrecIssue = iss);
      keys = iss.keys;
    } else if (iss.code === "invalid_key" && iss.origin === "record" && iss.path?.length === 1) {
      const k = String(iss.path[0]);
      if (!keyIssues.has(k))
        keyIssues.set(k, iss);
      keys = [k];
    } else {
      return false;
    }
    for (const k of keys) {
      if (!unrecKeys.has(k))
        unrecKeys.set(k, {});
      unrecKeys.get(k)[side] = true;
    }
    return true;
  };
  for (const iss of left.issues) {
    if (!collect(iss, "l"))
      result.issues.push(iss);
  }
  for (const iss of right.issues) {
    if (!collect(iss, "r"))
      result.issues.push(iss);
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length) {
    const aggregated = unrecIssue ? bothKeys.filter((k) => unrecIssue.keys.includes(k)) : [];
    if (aggregated.length)
      result.issues.push({ ...unrecIssue, keys: aggregated });
    for (const k of bothKeys) {
      if (!aggregated.includes(k) && keyIssues.has(k))
        result.issues.push(keyIssues.get(k));
    }
  }
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    if (aborted(result))
      return result;
    throw new Error(`Unmergable intersection. Error path: ` + `${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodRecord = /* @__PURE__ */ $constructor("$ZodRecord", (inst, def) => {
  $ZodType.init(inst, def);
  const memo = globalConfig.memoizer;
  memo?.attach(inst);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isPlainObject(input)) {
      payload.issues.push({
        expected: "record",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    const proms = [];
    const values = def.keyType._zod.values;
    if (values && !def.partial) {
      payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
      const recordKeys = new Set;
      for (const key of values) {
        if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
          recordKeys.add(typeof key === "number" ? key.toString() : key);
          if (key === "__proto__")
            continue;
          const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
          if (keyResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (keyResult.issues.length) {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
            continue;
          }
          const outKey = keyResult.value;
          if (outKey === "__proto__")
            continue;
          const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
          if (result instanceof Promise) {
            proms.push(result.then((result) => {
              if (result.issues.length) {
                payload.issues.push(...prefixIssues(key, result.issues));
              }
              payload.value[outKey] = result.value;
            }));
          } else {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }
        }
      }
      let unrecognized;
      for (const key in input) {
        if (!recordKeys.has(key)) {
          if (def.mode === "loose") {
            if (key === "__proto__")
              continue;
            payload.value[key] = input[key];
          } else {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          }
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized,
          continue: true
        });
      }
    } else {
      payload.value = memo ? memo.alloc(inst, payload, {}, ctx) : {};
      let unrecognized;
      for (const key of Reflect.ownKeys(input)) {
        if (key === "__proto__")
          continue;
        if (!Object.prototype.propertyIsEnumerable.call(input, key))
          continue;
        let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
        if (keyResult instanceof Promise) {
          throw new Error("Async schemas not supported in object keys currently");
        }
        const checkNumericKey = typeof key === "string" && number.test(key) && keyResult.issues.length;
        if (checkNumericKey) {
          const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
          if (retryResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (retryResult.issues.length === 0) {
            keyResult = retryResult;
          }
        }
        if (keyResult.issues.length) {
          if (def.mode === "loose") {
            payload.value[key] = input[key];
          } else if (values) {
            unrecognized = unrecognized ?? [];
            unrecognized.push(key);
          } else {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
          }
          continue;
        }
        const outKey = keyResult.value;
        if (outKey === "__proto__")
          continue;
        const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((result) => {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }));
        } else {
          if (result.issues.length) {
            payload.issues.push(...prefixIssues(key, result.issues));
          }
          payload.value[outKey] = result.value;
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized,
          continue: true
        });
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
var $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  defineLazyInternal(inst, "pattern", (zod) => {
    const patternValues = getEnumValues(zod.def.entries).filter((k) => propertyKeyTypes.has(typeof k));
    return new RegExp(patternValues.length ? `^(${patternValues.map((o) => escapeRegex(o.toString())).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
  $ZodType.init(inst, def);
  const values = new Set(def.values);
  inst._zod.values = values;
  defineLazyInternal(inst, "pattern", (zod) => {
    const vals = zod.def.values;
    return new RegExp(vals.length ? `^(${vals.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$` : "^[^\\s\\S]$");
  });
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (values.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values: def.values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  globalConfig.memoizer?.guard(inst);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output) => {
        payload.value = output;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError;
    }
    payload.value = _out;
    return payload;
  };
});
function handleOptionalResult(payload, result) {
  payload.value = result.issues.length ? undefined : result.value;
  return payload;
}
var $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  inst._zod.optout = "optional";
  defineLazyInternal(inst, "values", (zod) => {
    const values = zod.def.innerType._zod.values;
    return values ? new Set([...values, undefined]) : undefined;
  });
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === undefined) {
      if (def.innerType._zod.optin !== "defaulted")
        return payload;
      const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
      if (result instanceof Promise)
        return result.then((result) => handleOptionalResult(payload, result));
      return handleOptionalResult(payload, result);
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "pattern", (zod) => zod.def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "pattern", (zod) => {
    const pattern = zod.def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : undefined;
  });
  defineLazyInternal(inst, "values", (zod) => {
    return zod.def.innerType._zod.values ? new Set([...zod.def.innerType._zod.values, null]) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null)
      return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleDefaultResult(result, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === undefined) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "defaulted";
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => {
    const v = zod.def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== undefined)) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleNonOptionalResult(result, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === undefined) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
function handleCatchResult(payload, result, def, ctx) {
  if (!result.issues.length) {
    payload.value = result.value;
    if (result.memo)
      payload.memo = true;
    return payload;
  }
  payload.value = def.catchValue({
    ...result,
    value: payload.value,
    error: {
      issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
    },
    input: payload.value
  });
  return payload;
}
var $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional");
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType._zod.optout);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run({ value: payload.value, issues: [] }, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleCatchResult(payload, result, def, ctx));
    }
    return handleCatchResult(payload, result, def, ctx);
  };
});
var $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "values", (zod) => zod.def.in._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.in._zod.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.out._zod.optout);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right) => handlePipeResult(right, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left) => handlePipeResult(left, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.some((iss) => iss.code !== "unrecognized_keys")) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues }, ctx);
}
var $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazyInternal(inst, "propValues", (zod) => zod.def.innerType._zod.propValues);
  defineLazyInternal(inst, "values", (zod) => zod.def.innerType._zod.values);
  defineLazyInternal(inst, "optin", (zod) => zod.def.innerType?._zod?.optin);
  defineLazyInternal(inst, "optout", (zod) => zod.def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  if (!payload.memo)
    payload.value = Object.freeze(payload.value);
  return payload;
}
var $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r) => handleRefineResult(r, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      path: [...inst._zod.def.path ?? []],
      continue: !inst._zod.def.abort
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
// node_modules/zod/v4/core/memoizer.js
class $ZodCyclicError extends Error {
  constructor() {
    super(`Cannot parse a reference cycle that closes through a transform`);
    this.name = "ZodCyclicError";
  }
}
var STATE = "~memo";
var NO_ISSUES = [];
function isRef(value) {
  return value !== null && typeof value === "object";
}
function cloneIssues(issues) {
  return issues.map((iss) => iss.path ? { ...iss, path: iss.path.slice() } : { ...iss });
}
var recursive = /* @__PURE__ */ new WeakMap;
var NONE = 0;
var ASSUMED = 1;
var PROVEN = 2;
function isRecursive(inst, stack, resolve) {
  const cached = recursive.get(inst);
  if (cached !== undefined)
    return cached ? PROVEN : NONE;
  if (stack.has(inst))
    return PROVEN;
  stack.add(inst);
  let result = NONE;
  const check = (child) => {
    if (result !== PROVEN && child?._zod) {
      const answer = isRecursive(child, stack, resolve);
      if (answer > result)
        result = answer;
    }
  };
  const shape = (sh, spread) => {
    let answer = NONE;
    for (const key of Reflect.ownKeys(sh)) {
      const desc = Object.getOwnPropertyDescriptor(sh, key);
      if (spread && !desc.enumerable)
        continue;
      const child = desc.get ? ASSUMED : desc.value?._zod ? isRecursive(desc.value, stack, resolve) : NONE;
      if (child > answer)
        answer = child;
    }
    return answer;
  };
  const merge = (answer) => {
    if (answer > result)
      result = answer;
  };
  const def = inst._zod.def;
  const kind = def.type;
  switch (kind) {
    case "object": {
      const raw = rawShape(def);
      merge(raw ? shape(raw, true) : ASSUMED);
      check(def.catchall);
      break;
    }
    case "array":
      check(def.element);
      break;
    case "tuple":
      for (const el of def.items)
        check(el);
      check(def.rest);
      break;
    case "record":
    case "map":
      check(def.keyType);
      check(def.valueType);
      break;
    case "set":
      check(def.valueType);
      break;
    case "union":
      for (const el of def.options)
        check(el);
      break;
    case "intersection":
      check(def.left);
      check(def.right);
      break;
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
    case "promise":
    case "success":
      check(def.innerType);
      break;
    case "pipe":
      check(def.in);
      check(def.out);
      break;
    case "function":
      check(def.input);
      check(def.output);
      break;
    case "lazy": {
      const inner = def._cachedInner ?? (resolve ? inst._zod.innerType : undefined);
      merge(inner ? isRecursive(inner, stack, false) : ASSUMED);
      break;
    }
    case "template_literal":
    case "string":
    case "number":
    case "int":
    case "boolean":
    case "bigint":
    case "symbol":
    case "undefined":
    case "null":
    case "void":
    case "never":
    case "any":
    case "unknown":
    case "date":
    case "nan":
    case "enum":
    case "literal":
    case "file":
    case "transform":
    case "custom":
      break;
    default: {
      for (const key in def) {
        const desc = Object.getOwnPropertyDescriptor(def, key);
        if (!desc || desc.get)
          continue;
        const value = desc.value;
        if (!value || typeof value !== "object")
          continue;
        if (value._zod)
          check(value);
        else if (Array.isArray(value))
          for (const el of value)
            check(el);
      }
    }
  }
  stack.delete(inst);
  return settle(inst, result);
}
function settle(inst, answer) {
  if (answer !== ASSUMED)
    recursive.set(inst, answer === PROVEN);
  return answer;
}
function bucketFor(state, inst) {
  let bucket = state.buckets.get(inst);
  if (!bucket) {
    bucket = new WeakMap;
    state.buckets.set(inst, bucket);
  }
  return bucket;
}
var handoff;
var open = [];
var memo = {
  alloc(_inst, payload, empty) {
    const bucket = handoff;
    if (!bucket)
      return empty;
    handoff = undefined;
    const entry = { value: empty, issues: null };
    bucket.set(payload.value, entry);
    open.push(entry);
    return empty;
  },
  guard(inst) {
    var _a;
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (ctx.direction !== "backward" && isBackEdge(ctx, payload.value))
          throw new $ZodCyclicError;
        return base(payload, ctx);
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  },
  attach(inst) {
    var _a;
    let isRecursiveInst;
    let rechecked = false;
    let lastCtx;
    let lastBucket;
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred.push(() => {
      const base = inst._zod.parse;
      const wrapped = (payload, ctx) => {
        if (isRecursiveInst === undefined) {
          const walked = isRecursive(inst, new Set, false);
          if (walked === NONE) {
            inst._zod.parse = base;
            if (inst._zod.run === wrapped)
              inst._zod.run = base;
            return base(payload, ctx);
          }
          if (walked === PROVEN || rechecked)
            isRecursiveInst = true;
          else
            rechecked = true;
        }
        const input = payload.value;
        if (!isRef(input))
          return base(payload, ctx);
        let state = ctx[STATE];
        if (!state) {
          state = { buckets: new WeakMap, backEdges: undefined };
          ctx[STATE] = state;
        }
        let bucket;
        if (lastCtx === ctx) {
          bucket = lastBucket;
        } else {
          bucket = bucketFor(state, inst);
          lastCtx = ctx;
          lastBucket = bucket;
        }
        const hit = bucket.get(input);
        if (hit) {
          payload.value = hit.value;
          if (hit.issues) {
            if (hit.issues.length)
              payload.issues.push(...cloneIssues(hit.issues));
          } else {
            payload.memo = true;
            state.backEdges ?? (state.backEdges = new WeakSet);
            state.backEdges.add(hit.value);
          }
          return payload;
        }
        handoff = bucket;
        const depth = open.length;
        const result = base(payload, ctx);
        handoff = undefined;
        const entry = open.length > depth ? open.pop() : undefined;
        if (result instanceof Promise) {
          return result.then((r) => {
            if (entry)
              entry.issues = r.issues.length ? cloneIssues(r.issues) : NO_ISSUES;
            return r;
          });
        }
        if (entry)
          entry.issues = result.issues.length ? cloneIssues(result.issues) : NO_ISSUES;
        return result;
      };
      inst._zod.parse = wrapped;
      if (inst._zod.run === base)
        inst._zod.run = wrapped;
    });
  }
};
function memoizer() {
  return memo;
}
function isBackEdge(ctx, value) {
  const backEdges = ctx[STATE]?.backEdges;
  return backEdges !== undefined && isRef(value) && backEdges.has(value);
}
// node_modules/zod/v4/locales/en.js
var error = () => {
  const Sizable = {
    string: { unit: "characters", verb: "to have" },
    file: { unit: "bytes", verb: "to have" },
    array: { unit: "items", verb: "to have" },
    set: { unit: "items", verb: "to have" },
    map: { unit: "entries", verb: "to have" }
  };
  function getSizing(origin) {
    return Sizable[origin] ?? null;
  }
  const FormatDictionary = {
    regex: "input",
    email: "email address",
    url: "URL",
    emoji: "emoji",
    uuid: "UUID",
    uuidv4: "UUIDv4",
    uuidv6: "UUIDv6",
    nanoid: "nanoid",
    guid: "GUID",
    cuid: "cuid",
    cuid2: "cuid2",
    ulid: "ULID",
    xid: "XID",
    ksuid: "KSUID",
    datetime: "ISO datetime",
    date: "ISO date",
    time: "ISO time",
    duration: "ISO duration",
    ipv4: "IPv4 address",
    ipv6: "IPv6 address",
    mac: "MAC address",
    cidrv4: "IPv4 range",
    cidrv6: "IPv6 range",
    base64: "base64-encoded string",
    base64url: "base64url-encoded string",
    json_string: "JSON string",
    e164: "E.164 number",
    currency_code: "currency code",
    credit_card: "credit card number",
    iban: "IBAN",
    jwt: "JWT",
    template_literal: "input"
  };
  const TypeDictionary = {
    nan: "NaN"
  };
  function getTypeName(type, input) {
    if (type === "number" && typeof input === "number" && !Number.isFinite(input)) {
      return String(input);
    }
    return TypeDictionary[type] ?? type;
  }
  return (issue) => {
    switch (issue.code) {
      case "invalid_type": {
        const expected = getTypeName(issue.expected);
        const receivedType = parsedType(issue.input);
        const received = getTypeName(receivedType, issue.input);
        return `Invalid input: expected ${expected}, received ${received}`;
      }
      case "invalid_value":
        if (issue.values.length === 1)
          return `Invalid input: expected ${stringifyPrimitive(issue.values[0])}`;
        return `Invalid option: expected one of ${joinValues(issue.values, "|")}`;
      case "too_big": {
        const adj = issue.exact ? "exactly " : issue.inclusive ? "<=" : "<";
        const sizing = getSizing(issue.origin);
        if (sizing)
          return `Too big: expected ${issue.origin ?? "value"} to have ${adj}${issue.maximum.toString()} ${sizing.unit ?? "elements"}`;
        return `Too big: expected ${issue.origin ?? "value"} to be ${adj}${issue.maximum.toString()}`;
      }
      case "too_small": {
        const adj = issue.exact ? "exactly " : issue.inclusive ? ">=" : ">";
        const sizing = getSizing(issue.origin);
        if (sizing) {
          return `Too small: expected ${issue.origin} to have ${adj}${issue.minimum.toString()} ${sizing.unit}`;
        }
        return `Too small: expected ${issue.origin} to be ${adj}${issue.minimum.toString()}`;
      }
      case "invalid_format": {
        const _issue = issue;
        if (_issue.format === "starts_with") {
          return `Invalid string: must start with "${_issue.prefix}"`;
        }
        if (_issue.format === "ends_with")
          return `Invalid string: must end with "${_issue.suffix}"`;
        if (_issue.format === "includes")
          return `Invalid string: must include "${_issue.includes}"`;
        if (_issue.format === "regex")
          return `Invalid string: must match pattern ${_issue.pattern}`;
        return `Invalid ${FormatDictionary[_issue.format] ?? issue.format}`;
      }
      case "not_multiple_of":
        return `Invalid number: must be a multiple of ${issue.divisor}`;
      case "unrecognized_keys":
        return `Unrecognized key${issue.keys.length > 1 ? "s" : ""}: ${joinValues(issue.keys, ", ")}`;
      case "invalid_key":
        return `Invalid key in ${issue.origin}`;
      case "invalid_union":
        if (issue.options && Array.isArray(issue.options) && issue.options.length > 0) {
          const opts = issue.options.map((o) => `'${o}'`).join(" | ");
          return `Invalid discriminator value. Expected ${opts}`;
        }
        if (issue.inclusive === false) {
          return "Invalid input: more than one option matched";
        }
        return "Invalid input";
      case "invalid_element":
        return `Invalid value in ${issue.origin}`;
      default:
        return `Invalid input`;
    }
  };
};
function en_default() {
  return {
    localeError: error()
  };
}
// node_modules/zod/v4/core/registries.js
var _a2;
class $ZodRegistry {
  constructor() {
    this._map = new WeakMap;
    this._idmap = new Map;
  }
  add(schema, ..._meta) {
    const meta = _meta[0];
    this._map.set(schema, meta);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.set(meta.id, schema);
    }
    return this;
  }
  clear() {
    this._map = new WeakMap;
    this._idmap = new Map;
    return this;
  }
  remove(schema) {
    const meta = this._map.get(schema);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.delete(meta.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : undefined;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
}
function registry() {
  return new $ZodRegistry;
}
(_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function snapshotChecks(def) {
  if (def.checks)
    def.checks = [...def.checks];
  return def;
}
function _string(Class, params) {
  return new Class(snapshotChecks({ type: "string", ...normalizeParams(params) }));
}
function _email(Class, params) {
  return new Class({
    type: "string",
    format: "email",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _guid(Class, params) {
  return new Class({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuid(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuidv4(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v4",
    ...normalizeParams(params)
  });
}
function _uuidv6(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v6",
    ...normalizeParams(params)
  });
}
function _uuidv7(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v7",
    ...normalizeParams(params)
  });
}
function _url(Class, params) {
  return new Class({
    type: "string",
    format: "url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _emoji2(Class, params) {
  return new Class({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _nanoid(Class, params) {
  return new Class({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid(Class, params) {
  return new Class({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid2(Class, params) {
  return new Class({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ulid(Class, params) {
  return new Class({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _xid(Class, params) {
  return new Class({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ksuid(Class, params) {
  return new Class({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv4(Class, params) {
  return new Class({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv6(Class, params) {
  return new Class({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv4(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv6(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64(Class, params) {
  return new Class({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64url(Class, params) {
  return new Class({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _e164(Class, params) {
  return new Class({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _jwt(Class, params) {
  return new Class({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _isoDateTime(Class, params) {
  return new Class({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: false,
    local: false,
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDate(Class, params) {
  return new Class({
    type: "string",
    format: "date",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _isoTime(Class, params) {
  return new Class({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDuration(Class, params) {
  return new Class({
    type: "string",
    format: "duration",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _number(Class, params) {
  return new Class(snapshotChecks({ type: "number", checks: [], ...normalizeParams(params) }));
}
function _int(Class, params) {
  return new Class({
    type: "number",
    check: "number_format",
    abort: false,
    format: "safeint",
    ...normalizeParams(params)
  });
}
function _boolean(Class, params) {
  return new Class({
    type: "boolean",
    ...normalizeParams(params)
  });
}
function _unknown(Class) {
  return new Class({
    type: "unknown"
  });
}
function _never(Class, params) {
  return new Class({
    type: "never",
    ...normalizeParams(params)
  });
}
function _lt(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _lte(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _gt(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _gte(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({
    check: "multiple_of",
    ...normalizeParams(params),
    value
  });
}
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
function _regex(pattern, params) {
  return new $ZodCheckRegex({
    check: "string_format",
    format: "regex",
    ...normalizeParams(params),
    pattern
  });
}
function _lowercase(params) {
  return new $ZodCheckLowerCase({
    check: "string_format",
    format: "lowercase",
    ...normalizeParams(params)
  });
}
function _uppercase(params) {
  return new $ZodCheckUpperCase({
    check: "string_format",
    format: "uppercase",
    ...normalizeParams(params)
  });
}
function _includes(includes, params) {
  return new $ZodCheckIncludes({
    check: "string_format",
    format: "includes",
    ...normalizeParams(params),
    includes
  });
}
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({
    check: "string_format",
    format: "starts_with",
    ...normalizeParams(params),
    prefix
  });
}
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({
    check: "string_format",
    format: "ends_with",
    ...normalizeParams(params),
    suffix
  });
}
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
function _normalize(form) {
  return _overwrite((input) => input.normalize(form));
}
function _trim() {
  return _overwrite((input) => input.trim());
}
function _toLowerCase() {
  return _overwrite((input) => input.toLowerCase());
}
function _toUpperCase() {
  return _overwrite((input) => input.toUpperCase());
}
function _slugify() {
  return _overwrite((input) => slugify(input));
}
function _array(Class, element, params) {
  return new Class({
    type: "array",
    element,
    ...normalizeParams(params)
  });
}
function _refine(Class, fn, _params) {
  const schema = new Class({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
function _superRefine(fn, params) {
  const ch = _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}
// node_modules/zod/v4/core/to-json-schema.js
function assignProps(target, ...sources) {
  for (const source of sources) {
    for (const key of Reflect.ownKeys(source)) {
      if (Object.prototype.propertyIsEnumerable.call(source, key)) {
        assignProp(target, key, source[key]);
      }
    }
  }
  return target;
}
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {}),
    io: params?.io ?? "output",
    counter: 0,
    seen: new Map,
    sharedDefsExtractedFor: undefined,
    sharedEmitDoneFor: undefined,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    intersections: [],
    deferred: [],
    external: params?.external ?? undefined
  };
}
function handleUnrepresentable(schema, ctx, json, params, message) {
  const result = typeof ctx.unrepresentable === "function" ? ctx.unrepresentable({ zodSchema: schema, path: params.path, message }) : ctx.unrepresentable;
  if (result === "any")
    return false;
  if (result === undefined || result === "throw")
    throw new Error(message);
  Object.assign(json, result);
  return true;
}
function processSchema(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: undefined, path: _params.path };
  ctx.seen.set(schema, result);
  ctx.sharedDefsExtractedFor = undefined;
  ctx.sharedEmitDoneFor = undefined;
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      processSchema(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta = ctx.metadataRegistry.get(schema);
  if (meta)
    assignProps(result.schema, meta);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema)
    (_a = result.schema).default ?? (_a.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function encodeJSONPointerSegment(segment) {
  return segment.replace(/~/g, "~0").replace(/\//g, "~1");
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  if (ctx.external && ctx.sharedDefsExtractedFor === ctx.external)
    return;
  const idToSchema = new Map;
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id) => id);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${encodeJSONPointerSegment(id)}` };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    if (entry[1] === root && !entry[1].schema.id) {
      return { ref: uriPrefix };
    }
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + encodeJSONPointerSegment(defId) };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema = seen.schema;
    for (const key in schema) {
      delete schema[key];
    }
    schema.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error("Cycle detected: " + `#/${seen.cycle?.join("/")}/<root>` + '\n\nSet the `cycles` parameter to `"ref"` to resolve cyclical schemas with defs.');
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
      }
    }
  }
  if (ctx.external)
    ctx.sharedDefsExtractedFor = ctx.external;
}
function compactTypeUnion(schema) {
  const options = schema.anyOf;
  if (!Array.isArray(options) || options.length === 0 || schema.type !== undefined)
    return;
  const types = [];
  for (const option of options) {
    if (!option || typeof option !== "object")
      return;
    compactTypeUnion(option);
    const keys = Object.keys(option);
    if (keys.length !== 1 || keys[0] !== "type")
      return;
    const type = option.type;
    for (const member of Array.isArray(type) ? type : [type]) {
      if (typeof member !== "string")
        return;
      if (!types.includes(member))
        types.push(member);
    }
  }
  delete schema.anyOf;
  schema.type = types.length === 1 ? types[0] : types;
}
var FOLDABLE_KEYS = new Set(["type", "properties", "required", "additionalProperties"]);
var UNION_KEYS = ["oneOf", "anyOf"];
function undeclaredConstraint(member) {
  const extra = member.additionalProperties;
  if (extra === undefined || extra === false || typeof extra !== "object" || extra === null)
    return null;
  return Object.keys(extra).length ? extra : null;
}
function foldObjects(members) {
  const objects = [];
  for (const member of members) {
    if (typeof member !== "object" || member.type !== "object")
      return null;
    for (const key in member) {
      if (!FOLDABLE_KEYS.has(key))
        return null;
    }
    objects.push(member);
  }
  const properties = {};
  const required = new Set;
  for (const object of objects) {
    for (const key in object.properties) {
      if (Object.prototype.hasOwnProperty.call(properties, key))
        continue;
      const parts = [];
      for (const other of objects) {
        const part = other.properties?.[key] ?? undeclaredConstraint(other);
        if (part === null || part === undefined)
          continue;
        if (!parts.some((seen) => JSON.stringify(seen) === JSON.stringify(part)))
          parts.push(part);
      }
      const merged = parts.length === 1 ? parts[0] : foldObjects(parts) ?? { allOf: parts };
      assignProp(properties, key, merged);
    }
    for (const key of object.required ?? [])
      required.add(key);
  }
  const folded = { type: "object", properties };
  if (required.size)
    folded.required = [...required];
  if (objects.every((object) => object.additionalProperties === false)) {
    folded.additionalProperties = false;
  } else {
    const constraints = [];
    for (const object of objects) {
      const constraint = undeclaredConstraint(object);
      if (constraint && !constraints.some((seen) => JSON.stringify(seen) === JSON.stringify(constraint)))
        constraints.push(constraint);
    }
    if (constraints.length === 1)
      folded.additionalProperties = constraints[0];
    else if (constraints.length > 1)
      folded.additionalProperties = { allOf: constraints };
  }
  return folded;
}
function foldIntersection(json) {
  const allOf = json.allOf;
  if (!Array.isArray(allOf) || allOf.length < 2)
    return;
  for (const key of FOLDABLE_KEYS)
    if (key in json)
      return;
  const unions = allOf.filter((m) => UNION_KEYS.some((k) => Array.isArray(m[k])));
  let folded = null;
  if (!unions.length) {
    folded = foldObjects(allOf);
  } else {
    const union = unions[0];
    const keyword = UNION_KEYS.find((k) => Array.isArray(union[k]));
    if (Object.keys(union).length !== 1)
      return;
    const rest = allOf.filter((m) => m !== union);
    const branches = union[keyword].map((branch) => foldObjects([...rest, branch]));
    if (branches.some((b) => !b))
      return;
    folded = { [keyword]: branches };
  }
  if (!folded)
    return;
  delete json.allOf;
  assignProps(json, folded);
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema = seen.def ?? seen.schema;
    const _cached = { ...schema };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema.allOf = schema.allOf ?? [];
        schema.allOf.push(refSchema);
      } else {
        assignProps(schema, refSchema);
      }
      assignProps(schema, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema,
      path: seen.path ?? []
    });
  };
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of [...ctx.seen.entries()].reverse()) {
      flattenRef(entry[0]);
    }
    if (ctx.target !== "openapi-3.0") {
      for (const entry of ctx.seen.entries()) {
        compactTypeUnion(entry[1].def ?? entry[1].schema);
      }
    }
    for (const rewrite of ctx.deferred)
      rewrite();
    if (ctx.intersections.length) {
      const carriers = new Map;
      for (const seen of ctx.seen.values()) {
        for (const json of [seen.schema, seen.def]) {
          const allOf = json?.allOf;
          if (!Array.isArray(allOf))
            continue;
          const existing = carriers.get(allOf);
          if (existing)
            existing.push(json);
          else
            carriers.set(allOf, [json]);
        }
      }
      for (const allOf of ctx.intersections) {
        for (const json of carriers.get(allOf) ?? [])
          foldIntersection(json);
      }
    }
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {}
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  assignProps(result, root.defId ? root.schema : root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== undefined && result.id === rootMetaId)
    delete result.id;
  const defs = ctx.external?.defs ?? {};
  if (!ctx.external || ctx.sharedEmitDoneFor !== ctx.external) {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.def && seen.defId) {
        if (seen.def.id === seen.defId)
          delete seen.def.id;
        assignProp(defs, seen.defId, seen.def);
      }
    }
  }
  if (ctx.external)
    ctx.sharedEmitDoneFor = ctx.external;
  if (ctx.external) {} else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: new Set };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault" || def.type === "catch") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec"))
      return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  processSchema(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
// node_modules/zod/v4/core/json-schema-processors.js
var narrowMin = (agg, key, value) => {
  if (agg[key] === undefined || value > agg[key])
    agg[key] = value;
};
var narrowMax = (agg, key, value) => {
  if (agg[key] === undefined || value < agg[key])
    agg[key] = value;
};
var narrowBoth = (agg, value) => {
  narrowMin(agg, "minimum", value);
  narrowMax(agg, "maximum", value);
};
var addDivisor = (agg, value) => {
  agg.multipleOf ?? (agg.multipleOf = []);
  if (!agg.multipleOf.includes(value))
    agg.multipleOf.push(value);
};
var addPattern = (agg, pattern) => {
  agg.patterns ?? (agg.patterns = new Set);
  agg.patterns.add(pattern);
};
var intersectMime = (agg, mime) => {
  agg.mime = agg.mime ? agg.mime.filter((m) => mime.includes(m)) : [...mime];
};
var setFormat = (agg, format) => {
  agg.format = format;
  if (format.includes("int"))
    agg.isInt = true;
};
var minContributor = (agg, def) => narrowMin(agg, "minimum", def.minimum);
var maxContributor = (agg, def) => narrowMax(agg, "maximum", def.maximum);
var formatContributor = (ranges) => (agg, def) => {
  setFormat(agg, def.format);
  const [minimum, maximum] = ranges[def.format];
  narrowMin(agg, "minimum", minimum);
  narrowMax(agg, "maximum", maximum);
};
var contributors = {
  greater_than: (agg, def) => narrowMin(agg, def.inclusive ? "minimum" : "exclusiveMinimum", def.value),
  less_than: (agg, def) => narrowMax(agg, def.inclusive ? "maximum" : "exclusiveMaximum", def.value),
  multiple_of: (agg, def) => addDivisor(agg, def.value),
  number_format: formatContributor(NUMBER_FORMAT_RANGES),
  bigint_format: formatContributor(BIGINT_FORMAT_RANGES),
  min_length: minContributor,
  max_length: maxContributor,
  length_equals: (agg, def) => narrowBoth(agg, def.length),
  min_size: minContributor,
  max_size: maxContributor,
  size_equals: (agg, def) => narrowBoth(agg, def.size),
  string_format: (agg, def) => {
    setFormat(agg, def.format);
    if (def.pattern)
      addPattern(agg, def.pattern);
    if (def.format === "base64" || def.format === "base64url")
      agg.contentEncoding = def.format;
    if (def.local || def.precision === -1)
      agg.laxFormat = true;
  },
  mime_type: (agg, def) => intersectMime(agg, def.mime)
};
function aggregateChecks(schema) {
  const agg = {};
  const def = schema._zod.def;
  const list = schema._zod.traits.has("$ZodCheck") ? [schema, ...def.checks ?? []] : def.checks ?? [];
  for (const ch of list)
    contributors[ch._zod.def.check]?.(agg, ch._zod.def);
  const bag = schema._zod.bag;
  if (bag.minimum !== undefined)
    narrowMin(agg, "minimum", bag.minimum);
  if (bag.exclusiveMinimum !== undefined)
    narrowMin(agg, "exclusiveMinimum", bag.exclusiveMinimum);
  if (bag.maximum !== undefined)
    narrowMax(agg, "maximum", bag.maximum);
  if (bag.exclusiveMaximum !== undefined)
    narrowMax(agg, "exclusiveMaximum", bag.exclusiveMaximum);
  if (bag.multipleOf !== undefined)
    addDivisor(agg, bag.multipleOf);
  if (bag.format !== undefined) {
    agg.format ?? (agg.format = bag.format);
    if (bag.format.includes("int"))
      agg.isInt = true;
  }
  if (bag.mime)
    intersectMime(agg, bag.mime);
  for (const pattern of bag.patterns ?? [])
    addPattern(agg, pattern);
  return agg;
}
var formatMap = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
};
var exactPatterns = new Map([
  [base64Charset, base64],
  [base64urlCharset, base64url]
]);
var exactPattern = (p) => exactPatterns.get(p) ?? p;
var stringProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  json.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding, laxFormat } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minLength = minimum;
  if (typeof maximum === "number")
    json.maxLength = maximum;
  if (format) {
    json.format = formatMap[format] ?? format;
    if (json.format === "")
      delete json.format;
    if (format === "time" || laxFormat) {
      delete json.format;
    }
  }
  if (contentEncoding)
    json.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const patternList = [...patterns].map(exactPattern);
    if (patternList.length === 1)
      json.pattern = patternList[0].source;
    else if (patternList.length > 1) {
      json.allOf = [
        ...patternList.map((regex) => ({
          ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
          pattern: regex.source
        }))
      ];
    }
  }
};
var numberProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const { minimum, maximum, multipleOf, exclusiveMaximum, exclusiveMinimum, isInt } = aggregateChecks(schema);
  json.type = isInt ? "integer" : "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json.minimum = exclusiveMinimum;
      json.exclusiveMinimum = true;
    } else {
      json.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json.maximum = exclusiveMaximum;
      json.exclusiveMaximum = true;
    } else {
      json.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json.maximum = maximum;
  }
  if (multipleOf) {
    const divisors = new Set;
    for (const divisor of multipleOf) {
      if (Number.isFinite(divisor) && divisor !== 0)
        divisors.add(Math.abs(divisor));
      else
        handleUnrepresentable(schema, ctx, json, params, `A multipleOf divisor of ${divisor} cannot be represented in JSON Schema`);
    }
    const [first, ...rest] = divisors;
    if (first !== undefined)
      json.multipleOf = first;
    if (rest.length)
      json.allOf = [...json.allOf ?? [], ...rest.map((m) => ({ multipleOf: m }))];
  }
};
var booleanProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
};
var neverProcessor = (_schema, _ctx, json, _params) => {
  json.not = {};
};
var unknownProcessor = (_schema, _ctx, _json, _params) => {};
var enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.length === 0) {
    json.not = {};
    return;
  }
  if (values.every((v) => typeof v === "number"))
    json.type = "number";
  if (values.every((v) => typeof v === "string"))
    json.type = "string";
  json.enum = values;
};
var literalProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  if (def.values.length === 0) {
    json.not = {};
    return;
  }
  const vals = [];
  for (const val of def.values) {
    if (val === undefined) {
      if (handleUnrepresentable(schema, ctx, json, params, "Literal `undefined` cannot be represented in JSON Schema"))
        return;
    } else if (typeof val === "bigint") {
      if (handleUnrepresentable(schema, ctx, json, params, "BigInt literals cannot be represented in JSON Schema"))
        return;
      vals.push(Number(val));
    } else {
      vals.push(val);
    }
  }
  if (vals.length === 0) {} else if (vals.length === 1) {
    const val = vals[0];
    json.type = val === null ? "null" : typeof val;
    if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") {
      json.enum = [val];
    } else {
      json.const = val;
    }
  } else {
    if (vals.every((v) => typeof v === "number"))
      json.type = "number";
    if (vals.every((v) => typeof v === "string"))
      json.type = "string";
    if (vals.every((v) => typeof v === "boolean"))
      json.type = "boolean";
    if (vals.every((v) => v === null))
      json.type = "null";
    json.enum = vals;
  }
};
var customProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Custom types cannot be represented in JSON Schema");
};
var transformProcessor = (schema, ctx, json, params) => {
  handleUnrepresentable(schema, ctx, json, params, "Transforms cannot be represented in JSON Schema");
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = aggregateChecks(schema);
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
  json.type = "array";
  json.items = processSchema(def.element, ctx, {
    ...params,
    path: [...params.path, "items"]
  });
};
function inputOptin(schema) {
  const def = schema._zod.def;
  if (def.type === "pipe" && def.in._zod.traits.has("$ZodTransform")) {
    return inputOptin(def.out);
  }
  if (def.type === "catch") {
    return inputOptin(def.innerType);
  }
  return schema._zod.optin;
}
var objectProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const shape = def.shape;
  const symbolKeys = Object.getOwnPropertySymbols(shape);
  if (symbolKeys.length && handleUnrepresentable(schema, ctx, json, params, "Symbol keys cannot be represented in JSON Schema")) {
    return;
  }
  json.type = "object";
  json.properties = {};
  for (const key in shape) {
    assignProp(json.properties, key, processSchema(shape[key], ctx, {
      ...params,
      path: [...params.path, "properties", key]
    }));
  }
  const requiredKeys = [];
  for (const key of Object.keys(shape)) {
    const field = def.shape[key];
    if (ctx.io === "input" ? inputOptin(field) === undefined : field._zod.optout === undefined) {
      requiredKeys.push(key);
    }
  }
  if (requiredKeys.length > 0) {
    json.required = requiredKeys;
  }
  if (def.catchall?._zod.def.type === "never") {
    json.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output")
      json.additionalProperties = false;
  } else if (def.catchall) {
    json.additionalProperties = processSchema(def.catchall, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
};
var unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => processSchema(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = processSchema(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = processSchema(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => ("allOf" in val) && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json.allOf = allOf;
  ctx.intersections.push(allOf);
};
function stringifyKeyNames(bySchema, json, visited) {
  if (json.$ref) {
    if (visited.has(json))
      return json;
    visited.add(json);
    const def = bySchema.get(json)?.def;
    if (!def)
      return json;
    const inlined = stringifyKeyNames(bySchema, def, visited);
    return inlined === def ? json : inlined;
  }
  for (const keyword of ["anyOf", "oneOf"]) {
    const branches = json[keyword];
    if (!Array.isArray(branches))
      continue;
    const mapped = branches.map((branch) => stringifyKeyNames(bySchema, branch, visited));
    if (mapped.some((branch, i) => branch !== branches[i]))
      json = { ...json, [keyword]: mapped };
  }
  const types = Array.isArray(json.type) ? json.type : [json.type];
  const numericType = !types.includes("string") && types.some((t) => t === "number" || t === "integer");
  const values = json.enum ?? (json.const !== undefined ? [json.const] : undefined);
  if (!numericType && !values?.some((v) => typeof v === "number"))
    return json;
  const { minimum, maximum, exclusiveMinimum, exclusiveMaximum, multipleOf, format, id, ...rest } = json;
  if (rest.enum)
    rest.enum = rest.enum.map((v) => typeof v === "number" ? String(v) : v);
  else if (typeof rest.const === "number")
    rest.const = String(rest.const);
  if (!numericType)
    return rest;
  rest.type = "string";
  if (!values)
    rest.pattern = (types.includes("number") ? number : integer).source;
  return rest;
}
var pendingRecords = new WeakMap;
function rewriteKeyNames(ctx) {
  const bySchema = new Map;
  for (const entry of ctx.seen.values()) {
    if (entry.def && !bySchema.has(entry.schema))
      bySchema.set(entry.schema, entry);
  }
  const rewrites = new Map;
  for (const record of pendingRecords.get(ctx) ?? []) {
    const seen = ctx.seen.get(record);
    const names = (seen?.def ?? seen?.schema)?.propertyNames;
    if (!names || names === true || rewrites.has(names))
      continue;
    const rewritten = stringifyKeyNames(bySchema, names, new Set);
    if (rewritten !== names)
      rewrites.set(names, rewritten);
  }
  if (!rewrites.size)
    return;
  for (const entry of ctx.seen.values()) {
    for (const carrier of [entry.schema, entry.def]) {
      const rewritten = carrier && rewrites.get(carrier.propertyNames);
      if (rewritten)
        carrier.propertyNames = rewritten;
    }
  }
}
var recordProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  const keyType = def.keyType;
  const patterns = aggregateChecks(keyType).patterns;
  if (def.mode === "loose" && patterns && patterns.size > 0) {
    const valueSchema = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "patternProperties", "*"]
    });
    json.patternProperties = {};
    for (const pattern of patterns) {
      assignProp(json.patternProperties, exactPattern(pattern).source, valueSchema);
    }
  } else {
    if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
      json.propertyNames = processSchema(def.keyType, ctx, {
        ...params,
        path: [...params.path, "propertyNames"]
      });
      let pending = pendingRecords.get(ctx);
      if (!pending) {
        pending = [];
        pendingRecords.set(ctx, pending);
        ctx.deferred.push(() => rewriteKeyNames(ctx));
      }
      pending.push(schema);
    }
    json.additionalProperties = processSchema(def.valueType, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
  const keyValues = keyType._zod.values;
  const omittableOnInput = ctx.io === "input" && inputOptin(def.valueType) !== undefined;
  if (keyValues && !def.partial && !omittableOnInput) {
    const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
    if (validKeyValues.length > 0) {
      json.required = validKeyValues.map(String);
    }
  }
};
var nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var UNREPRESENTABLE_DEFAULT = Symbol();
function serializeDefaultValue(value, schema, ctx, json, params) {
  let unrepresentable = false;
  const serialized = JSON.stringify(value, (_, val) => {
    if (typeof val !== "bigint")
      return val;
    unrepresentable = true;
    return null;
  });
  if (!unrepresentable)
    return JSON.parse(serialized);
  handleUnrepresentable(schema, ctx, json, params, "BigInt defaults cannot be represented in JSON Schema");
  return UNREPRESENTABLE_DEFAULT;
}
var defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json.default = value;
};
var prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io !== "input")
    return;
  const value = serializeDefaultValue(def.defaultValue, schema, ctx, json, params);
  if (value !== UNREPRESENTABLE_DEFAULT)
    json._prefault = value;
};
var catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(undefined);
  } catch {
    handleUnrepresentable(schema, ctx, json, params, "Dynamic catch values are not supported in JSON Schema");
    return;
  }
  json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  processSchema(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  processSchema(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
// node_modules/zod/v4/classic/errors.js
var _installedErrorProtos = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function _lazyMethod(proto, key, make) {
  Object.defineProperty(proto, key, {
    configurable: true,
    enumerable: false,
    get() {
      const value = make(this);
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
      return value;
    },
    set(value) {
      Object.defineProperty(this, key, { value, configurable: true, writable: true });
    }
  });
}
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  const proto = Object.getPrototypeOf(inst);
  if (_installedErrorProtos.has(proto))
    return;
  _installedErrorProtos.add(proto);
  _lazyMethod(proto, "format", (self) => (mapper) => formatError(self, mapper));
  _lazyMethod(proto, "flatten", (self) => (mapper) => flattenError(self, mapper));
  _lazyMethod(proto, "addIssue", (self) => (issue) => {
    self.issues.push(issue);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  _lazyMethod(proto, "addIssues", (self) => (issues) => {
    self.issues.push(...issues);
    self.message = JSON.stringify(self.issues, jsonStringifyReplacer, 2);
  });
  Object.defineProperty(proto, "isEmpty", {
    configurable: true,
    enumerable: false,
    get() {
      return this.issues.length === 0;
    }
  });
};
var ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer2, undefined, {
  Parent: Error
});

// node_modules/zod/v4/classic/parse.js
var parse2 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

// node_modules/zod/v4/classic/schemas.js
function _ensureDefaultLocale() {
  if (!globalConfig.localeError)
    config(en_default());
}
function _ensureDefaultMemoizer() {
  if (!globalConfig.memoizer)
    config({ memoizer: memoizer() });
}
var ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
  _ensureDefaultLocale();
  $ZodType.init(inst, def);
  inst.def = def;
  inst.type = def.type;
  return inst;
}, {
  check(...chks) {
    const def = this.def;
    return this.clone(mergeDefs(def, {
      checks: [
        ...def.checks ?? [],
        ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
      ]
    }), { parent: true });
  },
  with(...chks) {
    return this.check(...chks);
  },
  clone(def, params) {
    return clone(this, def, params);
  },
  brand() {
    return this;
  },
  register(reg, meta) {
    reg.add(this, meta);
    return this;
  },
  refine(check, params) {
    return this.check(refine(check, params));
  },
  superRefine(refinement, params) {
    return this.check(superRefine(refinement, params));
  },
  overwrite(fn) {
    return this.check(_overwrite(fn));
  },
  optional() {
    return optional(this);
  },
  exactOptional() {
    return exactOptional(this);
  },
  nullable() {
    return nullable(this);
  },
  nullish() {
    return optional(nullable(this));
  },
  nonoptional(params) {
    return nonoptional(this, params);
  },
  array() {
    return array(this);
  },
  or(arg) {
    return union([this, arg]);
  },
  and(arg) {
    return intersection(this, arg);
  },
  transform(tx) {
    return pipe(this, transform(tx));
  },
  default(d) {
    return _default(this, d);
  },
  prefault(d) {
    return prefault(this, d);
  },
  catch(params) {
    return _catch(this, params);
  },
  pipe(target) {
    return pipe(this, target);
  },
  readonly() {
    return readonly(this);
  },
  describe(description) {
    const cl = this.clone();
    globalRegistry.add(cl, { description });
    return cl;
  },
  meta(...args) {
    if (args.length === 0)
      return globalRegistry.get(this);
    const cl = this.clone();
    globalRegistry.add(cl, args[0]);
    return cl;
  },
  isOptional() {
    return this.safeParse(undefined).success;
  },
  isNullable() {
    return this.safeParse(null).success;
  },
  apply(fn, ...args) {
    return args.length === 0 ? fn(this) : fn(this, ...args);
  },
  get "~standard"() {
    return hide(this, "~standard", {
      ...standardProps(this),
      jsonSchema: {
        input: createStandardJSONSchemaMethod(this, "input"),
        output: createStandardJSONSchemaMethod(this, "output")
      }
    });
  },
  set "~standard"(value) {
    own(this, "~standard", value);
  },
  parse: function _parse(data, params) {
    return parse2(this, data, params, { callee: _parse });
  },
  parseAsync: async function _parseAsync(data, params) {
    return await parseAsync(this, data, params, { callee: _parseAsync });
  },
  safeParse(data, params) {
    return safeParse(this, data, params);
  },
  async safeParseAsync(data, params) {
    return safeParseAsync(this, data, params);
  },
  get spa() {
    return this?.safeParseAsync;
  },
  set spa(value) {
    own(this, "spa", value);
  },
  validate(data, params) {
    return validate(this, data, params);
  },
  validateAsync(data, params) {
    return validateAsync(this, data, params);
  },
  encode: function _encode(data, params) {
    return encode(this, data, params, { callee: _encode });
  },
  decode: function _decode(data, params) {
    return decode(this, data, params, { callee: _decode });
  },
  encodeAsync: async function _encodeAsync(data, params) {
    return await encodeAsync(this, data, params, { callee: _encodeAsync });
  },
  decodeAsync: async function _decodeAsync(data, params) {
    return await decodeAsync(this, data, params, { callee: _decodeAsync });
  },
  safeEncode(data, params) {
    return safeEncode(this, data, params);
  },
  safeDecode(data, params) {
    return safeDecode(this, data, params);
  },
  async safeEncodeAsync(data, params) {
    return safeEncodeAsync(this, data, params);
  },
  async safeDecodeAsync(data, params) {
    return safeDecodeAsync(this, data, params);
  },
  toJSONSchema(params) {
    return createToJSONSchemaMethod(this, {})(params);
  },
  get description() {
    return globalRegistry.get(this)?.description;
  },
  get _def() {
    return this._zod.def;
  }
});
var _ZodString = /* @__PURE__ */ $constructor("_ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
}, /* @__PURE__ */ derived({
  format: (inst) => aggregateChecks(inst).format ?? null,
  minLength: (inst) => aggregateChecks(inst).minimum ?? null,
  maxLength: (inst) => aggregateChecks(inst).maximum ?? null
}, {
  regex(...args) {
    return this.check(_regex(...args));
  },
  includes(...args) {
    return this.check(_includes(...args));
  },
  startsWith(...args) {
    return this.check(_startsWith(...args));
  },
  endsWith(...args) {
    return this.check(_endsWith(...args));
  },
  min(...args) {
    return this.check(_minLength(...args));
  },
  max(...args) {
    return this.check(_maxLength(...args));
  },
  length(...args) {
    return this.check(_length(...args));
  },
  nonempty(...args) {
    return this.check(_minLength(1, ...args));
  },
  lowercase(params) {
    return this.check(_lowercase(params));
  },
  uppercase(params) {
    return this.check(_uppercase(params));
  },
  trim() {
    return this.check(_trim());
  },
  normalize(...args) {
    return this.check(_normalize(...args));
  },
  toLowerCase() {
    return this.check(_toLowerCase());
  },
  toUpperCase() {
    return this.check(_toUpperCase());
  },
  slugify() {
    return this.check(_slugify());
  }
}));
var ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  _ZodString.init(inst, def);
}, {
  email(params) {
    return this.check(_email(ZodEmail, params));
  },
  url(params) {
    return this.check(_url(ZodURL, params));
  },
  jwt(params) {
    return this.check(_jwt(ZodJWT, params));
  },
  emoji(params) {
    return this.check(_emoji2(ZodEmoji, params));
  },
  guid(params) {
    return this.check(_guid(ZodGUID, params));
  },
  uuid(params) {
    return this.check(_uuid(ZodUUID, params));
  },
  uuidv4(params) {
    return this.check(_uuidv4(ZodUUID, params));
  },
  uuidv6(params) {
    return this.check(_uuidv6(ZodUUID, params));
  },
  uuidv7(params) {
    return this.check(_uuidv7(ZodUUID, params));
  },
  nanoid(params) {
    return this.check(_nanoid(ZodNanoID, params));
  },
  cuid(params) {
    return this.check(_cuid(ZodCUID, params));
  },
  cuid2(params) {
    return this.check(_cuid2(ZodCUID2, params));
  },
  ulid(params) {
    return this.check(_ulid(ZodULID, params));
  },
  base64(params) {
    return this.check(_base64(ZodBase64, params));
  },
  base64url(params) {
    return this.check(_base64url(ZodBase64URL, params));
  },
  xid(params) {
    return this.check(_xid(ZodXID, params));
  },
  ksuid(params) {
    return this.check(_ksuid(ZodKSUID, params));
  },
  ipv4(params) {
    return this.check(_ipv4(ZodIPv4, params));
  },
  ipv6(params) {
    return this.check(_ipv6(ZodIPv6, params));
  },
  cidrv4(params) {
    return this.check(_cidrv4(ZodCIDRv4, params));
  },
  cidrv6(params) {
    return this.check(_cidrv6(ZodCIDRv6, params));
  },
  e164(params) {
    return this.check(_e164(ZodE164, params));
  },
  datetime(params) {
    return this.check(_isoDateTime(ZodISODateTime, params));
  },
  date(params) {
    return this.check(_isoDate(ZodISODate, params));
  },
  time(params) {
    return this.check(_isoTime(ZodISOTime, params));
  },
  duration(params) {
    return this.check(_isoDuration(ZodISODuration, params));
  }
});
function string2(params) {
  return _string(ZodString, params);
}
var ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  _ZodString.init(inst, def);
});
var ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
  $ZodISODateTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
  $ZodISODate.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
  $ZodISOTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
  $ZodISODuration.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
  $ZodEmail.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
  $ZodGUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
  $ZodUUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
  $ZodURL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function url(params) {
  return _url(ZodURL, params);
}
var ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
  $ZodEmoji.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
  $ZodNanoID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
  $ZodCUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
  $ZodCUID2.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
  $ZodULID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
  $ZodXID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
  $ZodKSUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
  $ZodIPv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
  $ZodIPv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
  $ZodCIDRv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
  $ZodCIDRv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
  $ZodBase64.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
  $ZodBase64URL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
  $ZodE164.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
  $ZodJWT.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNumber = /* @__PURE__ */ $constructor("ZodNumber", (inst, def) => {
  $ZodNumber.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
  inst.isFinite = true;
}, /* @__PURE__ */ derived({
  minValue: (inst) => {
    const { minimum, exclusiveMinimum } = aggregateChecks(inst);
    return Math.max(minimum ?? Number.NEGATIVE_INFINITY, exclusiveMinimum ?? Number.NEGATIVE_INFINITY);
  },
  maxValue: (inst) => {
    const { maximum, exclusiveMaximum } = aggregateChecks(inst);
    return Math.min(maximum ?? Number.POSITIVE_INFINITY, exclusiveMaximum ?? Number.POSITIVE_INFINITY);
  },
  isInt: (inst) => {
    const { isInt, multipleOf } = aggregateChecks(inst);
    return !!isInt || !!multipleOf?.some(Number.isSafeInteger);
  },
  format: (inst) => aggregateChecks(inst).format ?? null
}, {
  gt(value, params) {
    return this.check(_gt(value, params));
  },
  gte(value, params) {
    return this.check(_gte(value, params));
  },
  min(value, params) {
    return this.check(_gte(value, params));
  },
  lt(value, params) {
    return this.check(_lt(value, params));
  },
  lte(value, params) {
    return this.check(_lte(value, params));
  },
  max(value, params) {
    return this.check(_lte(value, params));
  },
  int(params) {
    return this.check(int(params));
  },
  safe(params) {
    return this.check(int(params));
  },
  positive(params) {
    return this.check(_gt(0, params));
  },
  nonnegative(params) {
    return this.check(_gte(0, params));
  },
  negative(params) {
    return this.check(_lt(0, params));
  },
  nonpositive(params) {
    return this.check(_lte(0, params));
  },
  multipleOf(value, params) {
    return this.check(_multipleOf(value, params));
  },
  step(value, params) {
    return this.check(_multipleOf(value, params));
  },
  finite() {
    return this;
  }
}));
function number2(params) {
  return _number(ZodNumber, params);
}
var ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
  $ZodNumberFormat.init(inst, def);
  ZodNumber.init(inst, def);
});
function int(params) {
  return _int(ZodNumberFormat, params);
}
var ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
  $ZodBoolean.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean2(params) {
  return _boolean(ZodBoolean, params);
}
var ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
  $ZodUnknown.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
  return _unknown(ZodUnknown);
}
var ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
  $ZodNever.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
  return _never(ZodNever, params);
}
var ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
  inst.element = def.element;
}, {
  min(n, params) {
    return this.check(_minLength(n, params));
  },
  nonempty(params) {
    return this.check(_minLength(1, params));
  },
  max(n, params) {
    return this.check(_maxLength(n, params));
  },
  length(n, params) {
    return this.check(_length(n, params));
  },
  unwrap() {
    return this.element;
  }
});
function array(element, params) {
  return _array(ZodArray, element, params);
}
var ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodObjectJIT.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
  installLazyProp(inst, "shape", (self) => self._zod.def.shape, false);
}, {
  keyof() {
    return _enum(Object.keys(this._zod.def.shape));
  },
  catchall(catchall) {
    return this.clone(mergeDefs(this._zod.def, { catchall }));
  },
  passthrough() {
    return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  loose() {
    return this.clone(mergeDefs(this._zod.def, { catchall: unknown() }));
  },
  strict() {
    return this.clone(mergeDefs(this._zod.def, { catchall: never() }));
  },
  strip() {
    return this.clone(mergeDefs(this._zod.def, { catchall: undefined }));
  },
  extend(incoming) {
    return extend(this, incoming);
  },
  safeExtend(incoming) {
    return safeExtend(this, incoming);
  },
  merge(other) {
    return merge(this, other);
  },
  pick(mask) {
    return pick(this, mask);
  },
  omit(mask) {
    return omit(this, mask);
  },
  partial(...args) {
    return partial(ZodOptional, this, args[0]);
  },
  exactPartial(...args) {
    return partial(ZodExactOptional, this, args[0], "exactPartial");
  },
  required(...args) {
    return required(ZodNonOptional, this, args[0]);
  }
});
function object(shape, params) {
  const def = {
    type: "object",
    shape: shape ?? {},
    ...normalizeParams(params)
  };
  return new ZodObject(def);
}
function looseObject(shape, params) {
  return new ZodObject({
    type: "object",
    shape,
    catchall: unknown(),
    ...normalizeParams(params)
  });
}
var ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...normalizeParams(params)
  });
}
var ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
var ZodRecord = /* @__PURE__ */ $constructor("ZodRecord", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodRecord.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
  inst.keyType = def.keyType;
  inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
  if (!valueType || !valueType._zod) {
    return new ZodRecord({
      type: "record",
      keyType: string2(),
      valueType: keyType,
      ...normalizeParams(valueType)
    });
  }
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    ...normalizeParams(params)
  });
}
var ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
  inst.enum = def.entries;
  inst.options = [...inst._zod.values];
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...normalizeParams(params)
  });
}
var ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
  $ZodLiteral.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
  inst.values = new Set(def.values);
  Object.defineProperty(inst, "value", {
    get() {
      if (def.values.length > 1) {
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      }
      return def.values[0];
    }
  });
});
function literal(value, params) {
  return new ZodLiteral({
    type: "literal",
    values: Array.isArray(value) ? value : [value],
    ...normalizeParams(params)
  });
}
var ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
  _ensureDefaultMemoizer();
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        if (!("input" in _issue))
          _issue.input = payload.value;
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output) => {
        payload.value = output;
        return payload;
      });
    }
    payload.value = output;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
var ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
var ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
var ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
var ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...normalizeParams(params)
  });
}
var ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : constantCatch(catchValue)
  });
}
var ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
  });
}
var ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
var ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return _superRefine(fn, params);
}
// node_modules/@agentclientprotocol/sdk/dist/schema-deserialize.js
var skippedItem = Symbol("skippedItem");
function defaultOnError(schema, fallback) {
  return schema.catch(fallback);
}
function requiredDefaultOnError(schema, fallback) {
  const schemaWithCatch = schema.catch(fallback);
  return unknown().transform((value, context) => {
    if (value !== undefined)
      return schemaWithCatch.parse(value);
    context.addIssue({
      code: "custom",
      message: "Required value is missing"
    });
    return NEVER;
  });
}
function stringTag(value, key) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return;
  }
  const tag = value[key];
  return typeof tag === "string" ? tag : undefined;
}
function excludeKnownTags(schema, key, knownTags) {
  return schema.superRefine((value, context) => {
    const tag = stringTag(value, key);
    if (tag !== undefined && knownTags.includes(tag)) {
      context.addIssue({
        code: "custom",
        path: [key],
        message: `${key} ${JSON.stringify(tag)} is reserved by a known variant, ` + `but the value does not match that variant's schema`
      });
    }
  });
}
function preserveCustomPayload(schema, key, knownTags) {
  return unknown().transform((value, context) => {
    const result = schema.safeParse(value);
    if (!result.success) {
      for (const issue of result.error.issues) {
        context.addIssue({ ...issue, input: value });
      }
      return NEVER;
    }
    const output = result.data;
    const tag = stringTag(value, key);
    if (tag !== undefined && !knownTags.includes(tag)) {
      const raw = value;
      for (const [property, rawValue] of Object.entries(raw)) {
        if (property === "__proto__")
          continue;
        if (!Object.hasOwn(output, property))
          output[property] = rawValue;
      }
    }
    return output;
  });
}
function vecSkipError(itemSchema) {
  return array(itemSchema.catch(skippedItem)).transform((items) => items.filter((item) => item !== skippedItem));
}

// node_modules/@agentclientprotocol/sdk/dist/schema/zod.gen.js
var zRequestId = union([number2(), string2()]).nullable();
var zSessionId = string2();
var zWriteTextFileRequest = object({
  sessionId: zSessionId,
  path: string2(),
  content: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zReadTextFileRequest = object({
  sessionId: zSessionId,
  path: string2(),
  line: defaultOnError(int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }).nullish(), () => {
    return;
  }),
  limit: defaultOnError(int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zToolCallId = string2();
var zToolKind = union([
  literal("read"),
  literal("edit"),
  literal("delete"),
  literal("move"),
  literal("search"),
  literal("execute"),
  literal("think"),
  literal("fetch"),
  literal("switch_mode"),
  literal("other")
]);
var zToolCallStatus = union([
  literal("pending"),
  literal("in_progress"),
  literal("completed"),
  literal("failed")
]);
var zRole = union([literal("assistant"), literal("user")]);
var zAnnotations = object({
  audience: defaultOnError(vecSkipError(zRole).nullish(), () => {
    return;
  }),
  lastModified: defaultOnError(string2().nullish(), () => {
    return;
  }),
  priority: defaultOnError(number2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zTextContent = object({
  annotations: defaultOnError(zAnnotations.nullish(), () => {
    return;
  }),
  text: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zImageContent = object({
  annotations: defaultOnError(zAnnotations.nullish(), () => {
    return;
  }),
  data: string2(),
  mimeType: string2(),
  uri: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAudioContent = object({
  annotations: defaultOnError(zAnnotations.nullish(), () => {
    return;
  }),
  data: string2(),
  mimeType: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zResourceLink = object({
  annotations: defaultOnError(zAnnotations.nullish(), () => {
    return;
  }),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  mimeType: defaultOnError(string2().nullish(), () => {
    return;
  }),
  name: string2(),
  size: defaultOnError(number2().nullish(), () => {
    return;
  }),
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  uri: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zTextResourceContents = object({
  mimeType: defaultOnError(string2().nullish(), () => {
    return;
  }),
  text: string2(),
  uri: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zBlobResourceContents = object({
  blob: string2(),
  mimeType: defaultOnError(string2().nullish(), () => {
    return;
  }),
  uri: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zEmbeddedResourceResource = union([
  zTextResourceContents,
  zBlobResourceContents
]);
var zEmbeddedResource = object({
  annotations: defaultOnError(zAnnotations.nullish(), () => {
    return;
  }),
  resource: zEmbeddedResourceResource,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zContentBlock = union([
  zTextContent.and(object({
    type: literal("text")
  })),
  zImageContent.and(object({
    type: literal("image")
  })),
  zAudioContent.and(object({
    type: literal("audio")
  })),
  zResourceLink.and(object({
    type: literal("resource_link")
  })),
  zEmbeddedResource.and(object({
    type: literal("resource")
  }))
]);
var zContent = object({
  content: zContentBlock,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zDiff = object({
  path: string2(),
  oldText: defaultOnError(string2().nullish(), () => {
    return;
  }),
  newText: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zTerminalId = string2();
var zTerminal = object({
  terminalId: zTerminalId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zToolCallContent = union([
  zContent.and(object({
    type: literal("content")
  })),
  zDiff.and(object({
    type: literal("diff")
  })),
  zTerminal.and(object({
    type: literal("terminal")
  }))
]);
var zToolCallLocation = object({
  path: string2(),
  line: defaultOnError(int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zToolCallUpdate = object({
  toolCallId: zToolCallId,
  kind: defaultOnError(zToolKind.nullish(), () => {
    return;
  }),
  status: defaultOnError(zToolCallStatus.nullish(), () => {
    return;
  }),
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  name: defaultOnError(string2().nullish(), () => {
    return;
  }),
  content: defaultOnError(vecSkipError(zToolCallContent).nullish(), () => {
    return;
  }),
  locations: defaultOnError(vecSkipError(zToolCallLocation).nullish(), () => {
    return;
  }),
  rawInput: defaultOnError(unknown().optional(), () => {
    return;
  }),
  rawOutput: defaultOnError(unknown().optional(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPermissionOptionId = string2();
var zPermissionOptionKind = union([
  literal("allow_once"),
  literal("allow_always"),
  literal("reject_once"),
  literal("reject_always")
]);
var zPermissionOption = object({
  optionId: zPermissionOptionId,
  name: string2(),
  kind: zPermissionOptionKind,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zRequestPermissionRequest = object({
  sessionId: zSessionId,
  toolCall: zToolCallUpdate,
  options: array(zPermissionOption),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zEnvVariable = object({
  name: string2(),
  value: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCreateTerminalRequest = object({
  sessionId: zSessionId,
  command: string2(),
  args: defaultOnError(vecSkipError(string2()).optional(), () => []),
  env: defaultOnError(vecSkipError(zEnvVariable).optional(), () => []),
  cwd: defaultOnError(string2().nullish(), () => {
    return;
  }),
  outputByteLimit: defaultOnError(number2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zTerminalOutputRequest = object({
  sessionId: zSessionId,
  terminalId: zTerminalId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zReleaseTerminalRequest = object({
  sessionId: zSessionId,
  terminalId: zTerminalId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zWaitForTerminalExitRequest = object({
  sessionId: zSessionId,
  terminalId: zTerminalId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zKillTerminalRequest = object({
  sessionId: zSessionId,
  terminalId: zTerminalId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zElicitationSessionScope = object({
  sessionId: zSessionId,
  toolCallId: defaultOnError(zToolCallId.nullish(), () => {
    return;
  })
});
var zElicitationRequestScope = object({
  requestId: zRequestId
});
var zElicitationSchemaType = literal("object");
var zStringFormat = union([
  literal("email"),
  literal("uri"),
  literal("date"),
  literal("date-time")
]);
var zEnumOption = object({
  const: string2(),
  title: string2(),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zStringPropertySchema = object({
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  minLength: int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }).nullish(),
  maxLength: int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }).nullish(),
  pattern: string2().nullish(),
  format: zStringFormat.nullish(),
  default: defaultOnError(string2().nullish(), () => {
    return;
  }),
  enum: array(string2()).nullish(),
  oneOf: array(zEnumOption).nullish(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNumberPropertySchema = object({
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  minimum: number2().nullish(),
  maximum: number2().nullish(),
  default: defaultOnError(number2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zIntegerPropertySchema = object({
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  minimum: number2().nullish(),
  maximum: number2().nullish(),
  default: defaultOnError(number2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zBooleanPropertySchema = object({
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  default: defaultOnError(boolean2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zStringMultiSelectItems = object({
  enum: array(string2()),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zTitledMultiSelectItems = object({
  anyOf: array(zEnumOption),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zMultiSelectItems = preserveCustomPayload(union([
  zStringMultiSelectItems.and(object({
    type: literal("string")
  })),
  excludeKnownTags(object({
    type: string2()
  }), "type", ["string"]),
  zTitledMultiSelectItems
]), "type", ["string"]);
var zMultiSelectPropertySchema = object({
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  minItems: number2().nullish(),
  maxItems: number2().nullish(),
  items: zMultiSelectItems,
  default: defaultOnError(vecSkipError(string2()).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zElicitationPropertySchema = preserveCustomPayload(union([
  zStringPropertySchema.and(object({
    type: literal("string")
  })),
  zNumberPropertySchema.and(object({
    type: literal("number")
  })),
  zIntegerPropertySchema.and(object({
    type: literal("integer")
  })),
  zBooleanPropertySchema.and(object({
    type: literal("boolean")
  })),
  zMultiSelectPropertySchema.and(object({
    type: literal("array")
  })),
  excludeKnownTags(object({
    type: string2()
  }), "type", ["array", "boolean", "integer", "number", "string"])
]), "type", ["array", "boolean", "integer", "number", "string"]);
var zElicitationSchema = object({
  type: defaultOnError(zElicitationSchemaType.optional().default("object"), () => "object"),
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  properties: record(string2(), zElicitationPropertySchema).optional().default({}),
  required: array(string2()).nullish(),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zElicitationFormMode = intersection(union([zElicitationSessionScope, zElicitationRequestScope]), object({
  requestedSchema: zElicitationSchema
}));
var zElicitationId = string2();
var zElicitationUrlMode = intersection(union([zElicitationSessionScope, zElicitationRequestScope]), object({
  elicitationId: zElicitationId,
  url: url()
}));
var zCreateElicitationRequest = preserveCustomPayload(intersection(union([
  zElicitationFormMode.and(object({
    mode: literal("form")
  })),
  zElicitationUrlMode.and(object({
    mode: literal("url")
  })),
  excludeKnownTags(intersection(union([zElicitationSessionScope, zElicitationRequestScope]), object({
    mode: string2()
  })), "mode", ["form", "url"])
]), object({
  message: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
})), "mode", ["form", "url"]);
var zMcpServerAcpId = string2();
var zMcpRequestId = string2();
var zMessageMcpRequest = object({
  serverId: zMcpServerAcpId,
  requestId: zMcpRequestId,
  method: string2(),
  params: record(string2(), unknown()).nullish(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zExtRequest = unknown();
var zAgentRequest = object({
  id: zRequestId,
  method: string2(),
  params: union([
    zWriteTextFileRequest,
    zReadTextFileRequest,
    zRequestPermissionRequest,
    zCreateTerminalRequest,
    zTerminalOutputRequest,
    zReleaseTerminalRequest,
    zWaitForTerminalExitRequest,
    zKillTerminalRequest,
    zCreateElicitationRequest,
    zMessageMcpRequest,
    zExtRequest
  ]).nullish()
});
var zProtocolVersion = int().gte(0).lte(65535);
var zPromptCapabilities = object({
  image: defaultOnError(boolean2().optional().default(false), () => false),
  audio: defaultOnError(boolean2().optional().default(false), () => false),
  embeddedContext: defaultOnError(boolean2().optional().default(false), () => false),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zMcpCapabilities = object({
  http: defaultOnError(boolean2().optional().default(false), () => false),
  sse: defaultOnError(boolean2().optional().default(false), () => false),
  acp: defaultOnError(boolean2().optional().default(false), () => false),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionListCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionDeleteCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionAdditionalDirectoriesCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionForkCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionResumeCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionCloseCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionCapabilities = object({
  list: defaultOnError(zSessionListCapabilities.nullish(), () => {
    return;
  }),
  delete: defaultOnError(zSessionDeleteCapabilities.nullish(), () => {
    return;
  }),
  additionalDirectories: defaultOnError(zSessionAdditionalDirectoriesCapabilities.nullish(), () => {
    return;
  }),
  fork: defaultOnError(zSessionForkCapabilities.nullish(), () => {
    return;
  }),
  resume: defaultOnError(zSessionResumeCapabilities.nullish(), () => {
    return;
  }),
  close: defaultOnError(zSessionCloseCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zLogoutCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAgentAuthCapabilities = object({
  logout: defaultOnError(zLogoutCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zProvidersCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesDocumentDidOpenCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zTextDocumentSyncKind = union([
  literal("full"),
  literal("incremental")
]);
var zNesDocumentDidChangeCapabilities = object({
  syncKind: zTextDocumentSyncKind,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesDocumentDidCloseCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesDocumentDidSaveCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesDocumentDidFocusCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesDocumentEventCapabilities = object({
  didOpen: defaultOnError(zNesDocumentDidOpenCapabilities.nullish(), () => {
    return;
  }),
  didChange: defaultOnError(zNesDocumentDidChangeCapabilities.nullish(), () => {
    return;
  }),
  didClose: defaultOnError(zNesDocumentDidCloseCapabilities.nullish(), () => {
    return;
  }),
  didSave: defaultOnError(zNesDocumentDidSaveCapabilities.nullish(), () => {
    return;
  }),
  didFocus: defaultOnError(zNesDocumentDidFocusCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesEventCapabilities = object({
  document: defaultOnError(zNesDocumentEventCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesRecentFilesCapabilities = object({
  maxCount: defaultOnError(int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesRelatedSnippetsCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesEditHistoryCapabilities = object({
  maxCount: defaultOnError(int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesUserActionsCapabilities = object({
  maxCount: defaultOnError(int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesOpenFilesCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesDiagnosticsCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesContextCapabilities = object({
  recentFiles: defaultOnError(zNesRecentFilesCapabilities.nullish(), () => {
    return;
  }),
  relatedSnippets: defaultOnError(zNesRelatedSnippetsCapabilities.nullish(), () => {
    return;
  }),
  editHistory: defaultOnError(zNesEditHistoryCapabilities.nullish(), () => {
    return;
  }),
  userActions: defaultOnError(zNesUserActionsCapabilities.nullish(), () => {
    return;
  }),
  openFiles: defaultOnError(zNesOpenFilesCapabilities.nullish(), () => {
    return;
  }),
  diagnostics: defaultOnError(zNesDiagnosticsCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesCapabilities = object({
  events: defaultOnError(zNesEventCapabilities.nullish(), () => {
    return;
  }),
  context: defaultOnError(zNesContextCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPositionEncodingKind = union([
  literal("utf-16"),
  literal("utf-32"),
  literal("utf-8")
]);
var zAgentCapabilities = object({
  loadSession: defaultOnError(boolean2().optional().default(false), () => false),
  promptCapabilities: defaultOnError(zPromptCapabilities.optional().default({
    image: false,
    audio: false,
    embeddedContext: false
  }), () => ({
    image: false,
    audio: false,
    embeddedContext: false
  })),
  mcpCapabilities: defaultOnError(zMcpCapabilities.optional().default({
    http: false,
    sse: false,
    acp: false
  }), () => ({
    http: false,
    sse: false,
    acp: false
  })),
  sessionCapabilities: defaultOnError(zSessionCapabilities.optional().default({}), () => ({})),
  auth: defaultOnError(zAgentAuthCapabilities.optional().default({}), () => ({})),
  providers: defaultOnError(zProvidersCapabilities.nullish(), () => {
    return;
  }),
  nes: defaultOnError(zNesCapabilities.nullish(), () => {
    return;
  }),
  positionEncoding: defaultOnError(zPositionEncodingKind.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAuthMethodId = string2();
var zAuthMethodTerminal = object({
  id: zAuthMethodId,
  name: string2(),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  args: defaultOnError(vecSkipError(string2()).optional(), () => []),
  env: defaultOnError(record(string2(), string2()).optional(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAuthMethodAgent = object({
  id: zAuthMethodId,
  name: string2(),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAuthMethod = union([
  zAuthMethodTerminal.and(object({
    type: literal("terminal")
  })),
  zAuthMethodAgent
]);
var zImplementation = object({
  name: string2(),
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  version: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zInitializeResponse = object({
  protocolVersion: zProtocolVersion,
  agentCapabilities: defaultOnError(zAgentCapabilities.optional().default({
    loadSession: false,
    promptCapabilities: {
      image: false,
      audio: false,
      embeddedContext: false
    },
    mcpCapabilities: {
      http: false,
      sse: false,
      acp: false
    },
    sessionCapabilities: {},
    auth: {}
  }), () => ({
    loadSession: false,
    promptCapabilities: {
      image: false,
      audio: false,
      embeddedContext: false
    },
    mcpCapabilities: {
      http: false,
      sse: false,
      acp: false
    },
    sessionCapabilities: {},
    auth: {}
  })),
  authMethods: defaultOnError(vecSkipError(zAuthMethod).optional().default([]), () => []),
  agentInfo: defaultOnError(zImplementation.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAuthenticateResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zProviderId = string2();
var zLlmProtocol = union([
  literal("anthropic"),
  literal("openai"),
  literal("azure"),
  literal("vertex"),
  literal("bedrock"),
  string2()
]);
var zProviderCurrentConfig = object({
  apiType: zLlmProtocol,
  baseUrl: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zProviderInfo = object({
  providerId: zProviderId,
  supported: requiredDefaultOnError(vecSkipError(zLlmProtocol), () => []),
  required: boolean2(),
  current: zProviderCurrentConfig.nullish(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zListProvidersResponse = object({
  providers: array(zProviderInfo),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSetProviderResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zDisableProviderResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zLogoutResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionModeId = string2();
var zSessionMode = object({
  id: zSessionModeId,
  name: string2(),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionModeState = object({
  currentModeId: zSessionModeId,
  availableModes: requiredDefaultOnError(vecSkipError(zSessionMode), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionConfigId = string2();
var zSessionConfigOptionCategory = union([
  literal("mode"),
  literal("model"),
  literal("model_config"),
  literal("thought_level"),
  string2()
]);
var zSessionConfigValueId = string2();
var zSessionConfigSelectOption = object({
  value: zSessionConfigValueId,
  name: string2(),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionConfigGroupId = string2();
var zSessionConfigSelectGroup = object({
  group: zSessionConfigGroupId,
  name: string2(),
  options: requiredDefaultOnError(vecSkipError(zSessionConfigSelectOption), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionConfigSelectOptions = union([
  array(zSessionConfigSelectOption),
  array(zSessionConfigSelectGroup)
]);
var zSessionConfigSelect = object({
  currentValue: zSessionConfigValueId,
  options: zSessionConfigSelectOptions
});
var zSessionConfigBoolean = object({
  currentValue: boolean2()
});
var zSessionConfigOption = intersection(union([
  zSessionConfigSelect.and(object({
    type: literal("select")
  })),
  zSessionConfigBoolean.and(object({
    type: literal("boolean")
  }))
]), object({
  id: zSessionConfigId,
  name: string2(),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  category: defaultOnError(zSessionConfigOptionCategory.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
}));
var zNewSessionResponse = object({
  sessionId: zSessionId,
  modes: defaultOnError(zSessionModeState.nullish(), () => {
    return;
  }),
  configOptions: defaultOnError(vecSkipError(zSessionConfigOption).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zLoadSessionResponse = object({
  modes: defaultOnError(zSessionModeState.nullish(), () => {
    return;
  }),
  configOptions: defaultOnError(vecSkipError(zSessionConfigOption).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionInfo = object({
  sessionId: zSessionId,
  cwd: string2(),
  additionalDirectories: defaultOnError(vecSkipError(string2()).optional(), () => []),
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  updatedAt: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zListSessionsResponse = object({
  sessions: requiredDefaultOnError(vecSkipError(zSessionInfo), () => []),
  nextCursor: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zDeleteSessionResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zForkSessionResponse = object({
  sessionId: zSessionId,
  modes: defaultOnError(zSessionModeState.nullish(), () => {
    return;
  }),
  configOptions: defaultOnError(vecSkipError(zSessionConfigOption).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zResumeSessionResponse = object({
  modes: defaultOnError(zSessionModeState.nullish(), () => {
    return;
  }),
  configOptions: defaultOnError(vecSkipError(zSessionConfigOption).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCloseSessionResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSetSessionModeResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSetSessionConfigOptionResponse = object({
  configOptions: requiredDefaultOnError(vecSkipError(zSessionConfigOption), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zStopReason = union([
  literal("end_turn"),
  literal("max_tokens"),
  literal("max_turn_requests"),
  literal("refusal"),
  literal("cancelled")
]);
var zUsage = object({
  totalTokens: number2(),
  inputTokens: number2(),
  outputTokens: number2(),
  thoughtTokens: defaultOnError(number2().nullish(), () => {
    return;
  }),
  cachedReadTokens: defaultOnError(number2().nullish(), () => {
    return;
  }),
  cachedWriteTokens: defaultOnError(number2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPromptResponse = object({
  stopReason: zStopReason,
  usage: defaultOnError(zUsage.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zStartNesResponse = object({
  sessionId: zSessionId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesSuggestionId = string2();
var zPosition = object({
  line: int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }),
  character: int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zRange = object({
  start: zPosition,
  end: zPosition,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesTextEdit = object({
  range: zRange,
  newText: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesEditSuggestion = object({
  id: zNesSuggestionId,
  uri: string2(),
  edits: array(zNesTextEdit),
  cursorPosition: defaultOnError(zPosition.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesJumpSuggestion = object({
  id: zNesSuggestionId,
  uri: string2(),
  position: zPosition,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesRenameSuggestion = object({
  id: zNesSuggestionId,
  uri: string2(),
  position: zPosition,
  newName: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesSearchAndReplaceSuggestion = object({
  id: zNesSuggestionId,
  uri: string2(),
  search: string2(),
  replace: string2(),
  isRegex: boolean2().nullish(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesSuggestion = union([
  zNesEditSuggestion.and(object({
    kind: literal("edit")
  })),
  zNesJumpSuggestion.and(object({
    kind: literal("jump")
  })),
  zNesRenameSuggestion.and(object({
    kind: literal("rename")
  })),
  zNesSearchAndReplaceSuggestion.and(object({
    kind: literal("searchAndReplace")
  }))
]);
var zSuggestNesResponse = object({
  suggestions: array(zNesSuggestion),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCloseNesResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zExtResponse = unknown();
var zErrorCode = union([
  literal(-32700),
  literal(-32600),
  literal(-32601),
  literal(-32602),
  literal(-32603),
  literal(-32800),
  literal(-32000),
  literal(-32002),
  int().min(-2147483648, {
    error: "Invalid value: Expected int32 to be >= -2147483648"
  }).max(2147483647, {
    error: "Invalid value: Expected int32 to be <= 2147483647"
  })
]);
var zError = object({
  code: zErrorCode,
  message: string2(),
  data: defaultOnError(unknown().optional(), () => {
    return;
  })
});
var zAgentResponse = union([
  object({
    id: zRequestId,
    result: union([
      zInitializeResponse,
      zAuthenticateResponse,
      zListProvidersResponse,
      zSetProviderResponse,
      zDisableProviderResponse,
      zLogoutResponse,
      zNewSessionResponse,
      zLoadSessionResponse,
      zListSessionsResponse,
      zDeleteSessionResponse,
      zForkSessionResponse,
      zResumeSessionResponse,
      zCloseSessionResponse,
      zSetSessionModeResponse,
      zSetSessionConfigOptionResponse,
      zPromptResponse,
      zStartNesResponse,
      zSuggestNesResponse,
      zCloseNesResponse,
      zExtResponse
    ])
  }),
  object({
    id: zRequestId,
    error: zError
  })
]);
var zMessageId = string2();
var zContentChunk = object({
  content: zContentBlock,
  messageId: defaultOnError(zMessageId.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zToolCall = object({
  toolCallId: zToolCallId,
  title: string2(),
  name: defaultOnError(string2().nullish(), () => {
    return;
  }),
  kind: defaultOnError(zToolKind.optional(), () => {
    return;
  }),
  status: defaultOnError(zToolCallStatus.optional(), () => {
    return;
  }),
  content: defaultOnError(vecSkipError(zToolCallContent).optional(), () => []),
  locations: defaultOnError(vecSkipError(zToolCallLocation).optional(), () => []),
  rawInput: defaultOnError(unknown().optional(), () => {
    return;
  }),
  rawOutput: defaultOnError(unknown().optional(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPlanEntryPriority = union([
  literal("high"),
  literal("medium"),
  literal("low")
]);
var zPlanEntryStatus = union([
  literal("pending"),
  literal("in_progress"),
  literal("completed")
]);
var zPlanEntry = object({
  content: string2(),
  priority: zPlanEntryPriority,
  status: zPlanEntryStatus,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPlan = object({
  entries: requiredDefaultOnError(vecSkipError(zPlanEntry), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPlanId = string2();
var zPlanItems = object({
  planId: zPlanId,
  entries: requiredDefaultOnError(vecSkipError(zPlanEntry), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPlanFile = object({
  planId: zPlanId,
  uri: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPlanMarkdown = object({
  planId: zPlanId,
  content: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPlanUpdateContent = union([
  zPlanItems.and(object({
    type: literal("items")
  })),
  zPlanFile.and(object({
    type: literal("file")
  })),
  zPlanMarkdown.and(object({
    type: literal("markdown")
  }))
]);
var zPlanUpdate = object({
  plan: zPlanUpdateContent,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPlanRemoved = object({
  planId: zPlanId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zUnstructuredCommandInput = object({
  hint: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAvailableCommandInput = zUnstructuredCommandInput;
var zAvailableCommand = object({
  name: string2(),
  description: string2(),
  input: defaultOnError(zAvailableCommandInput.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAvailableCommandsUpdate = object({
  availableCommands: requiredDefaultOnError(vecSkipError(zAvailableCommand), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCurrentModeUpdate = object({
  currentModeId: zSessionModeId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zConfigOptionUpdate = object({
  configOptions: requiredDefaultOnError(vecSkipError(zSessionConfigOption), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionInfoUpdate = object({
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  updatedAt: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCost = object({
  amount: number2(),
  currency: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zUsageUpdate = object({
  used: number2(),
  size: number2(),
  cost: defaultOnError(zCost.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNoticeSeverity = union([
  literal("info"),
  literal("warning"),
  literal("error"),
  string2()
]);
var zNotice = object({
  severity: zNoticeSeverity,
  title: string2().min(1),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCompactionId = string2();
var zCompactionStatus = union([
  literal("in_progress"),
  literal("completed"),
  literal("failed"),
  literal("cancelled"),
  string2()
]);
var zCompactionUpdate = object({
  compactionId: zCompactionId,
  status: zCompactionStatus,
  summary: defaultOnError(vecSkipError(zContentBlock).nullish(), () => {
    return;
  }),
  error: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCompactionSummaryChunk = object({
  compactionId: zCompactionId,
  content: zContentBlock,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionCancelCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSubagentSessionCapabilities = object({
  cancel: defaultOnError(zSessionCancelCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zRunningStateUpdate = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zIdleStateUpdate = object({
  stopReason: defaultOnError(zStopReason.nullish(), () => {
    return;
  }),
  usage: defaultOnError(zUsage.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zRequiresActionStateUpdate = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zUnknownStateUpdate = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zStateUpdate = preserveCustomPayload(union([
  zRunningStateUpdate.and(object({
    state: literal("running")
  })),
  zIdleStateUpdate.and(object({
    state: literal("idle")
  })),
  zRequiresActionStateUpdate.and(object({
    state: literal("requires_action")
  })),
  zUnknownStateUpdate.and(object({
    state: literal("unknown")
  })),
  excludeKnownTags(object({
    state: string2()
  }), "state", ["idle", "requires_action", "running", "unknown"])
]), "state", ["idle", "requires_action", "running", "unknown"]);
var zSubagentUpdate = object({
  sessionId: zSessionId,
  title: defaultOnError(string2().nullish(), () => {
    return;
  }),
  description: defaultOnError(string2().nullish(), () => {
    return;
  }),
  capabilities: defaultOnError(zSubagentSessionCapabilities.nullish(), () => {
    return;
  }),
  state: defaultOnError(zStateUpdate.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionMessage = object({
  messageId: zMessageId,
  senderSessionId: defaultOnError(zSessionId.nullish(), () => {
    return;
  }),
  recipientSessionId: defaultOnError(zSessionId.nullish(), () => {
    return;
  }),
  content: defaultOnError(vecSkipError(zContentBlock).nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionMessageChunk = object({
  messageId: zMessageId,
  senderSessionId: defaultOnError(zSessionId.nullish(), () => {
    return;
  }),
  recipientSessionId: defaultOnError(zSessionId.nullish(), () => {
    return;
  }),
  content: zContentBlock,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionUpdate = union([
  zContentChunk.and(object({
    sessionUpdate: literal("user_message_chunk")
  })),
  zContentChunk.and(object({
    sessionUpdate: literal("agent_message_chunk")
  })),
  zContentChunk.and(object({
    sessionUpdate: literal("agent_thought_chunk")
  })),
  zToolCall.and(object({
    sessionUpdate: literal("tool_call")
  })),
  zToolCallUpdate.and(object({
    sessionUpdate: literal("tool_call_update")
  })),
  zPlan.and(object({
    sessionUpdate: literal("plan")
  })),
  zPlanUpdate.and(object({
    sessionUpdate: literal("plan_update")
  })),
  zPlanRemoved.and(object({
    sessionUpdate: literal("plan_removed")
  })),
  zAvailableCommandsUpdate.and(object({
    sessionUpdate: literal("available_commands_update")
  })),
  zCurrentModeUpdate.and(object({
    sessionUpdate: literal("current_mode_update")
  })),
  zConfigOptionUpdate.and(object({
    sessionUpdate: literal("config_option_update")
  })),
  zSessionInfoUpdate.and(object({
    sessionUpdate: literal("session_info_update")
  })),
  zUsageUpdate.and(object({
    sessionUpdate: literal("usage_update")
  })),
  zNotice.and(object({
    sessionUpdate: literal("notice")
  })),
  zCompactionUpdate.and(object({
    sessionUpdate: literal("compaction_update")
  })),
  zCompactionSummaryChunk.and(object({
    sessionUpdate: literal("compaction_summary_chunk")
  })),
  zSubagentUpdate.and(object({
    sessionUpdate: literal("subagent_update")
  })),
  zSessionMessage.and(object({
    sessionUpdate: literal("session_message")
  })),
  zSessionMessageChunk.and(object({
    sessionUpdate: literal("session_message_chunk")
  }))
]);
var zSessionNotification = object({
  sessionId: zSessionId,
  update: zSessionUpdate,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCompleteElicitationNotification = object({
  elicitationId: zElicitationId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zExtNotification = unknown();
var zAgentNotification = object({
  method: string2(),
  params: union([
    zSessionNotification,
    zCompleteElicitationNotification,
    zExtNotification
  ]).nullish()
});
var zFileSystemCapabilities = object({
  readTextFile: defaultOnError(boolean2().optional().default(false), () => false),
  writeTextFile: defaultOnError(boolean2().optional().default(false), () => false),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCompactionCapabilities = record(string2(), unknown());
var zBooleanConfigOptionCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSessionConfigOptionsCapabilities = object({
  boolean: defaultOnError(zBooleanConfigOptionCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNoticeCapabilities = record(string2(), unknown());
var zClientSessionCapabilities = object({
  compaction: defaultOnError(zCompactionCapabilities.nullish(), () => {
    return;
  }),
  configOptions: defaultOnError(zSessionConfigOptionsCapabilities.nullish(), () => {
    return;
  }),
  notices: defaultOnError(zNoticeCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSubagentCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zPlanCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAuthCapabilities = object({
  terminal: defaultOnError(boolean2().optional().default(false), () => false),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zElicitationFormCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zElicitationUrlCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zElicitationCapabilities = object({
  form: defaultOnError(zElicitationFormCapabilities.nullish(), () => {
    return;
  }),
  url: defaultOnError(zElicitationUrlCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesJumpCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesRenameCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesSearchAndReplaceCapabilities = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zClientNesCapabilities = object({
  jump: defaultOnError(zNesJumpCapabilities.nullish(), () => {
    return;
  }),
  rename: defaultOnError(zNesRenameCapabilities.nullish(), () => {
    return;
  }),
  searchAndReplace: defaultOnError(zNesSearchAndReplaceCapabilities.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zClientCapabilities = object({
  fs: defaultOnError(zFileSystemCapabilities.optional().default({ readTextFile: false, writeTextFile: false }), () => ({ readTextFile: false, writeTextFile: false })),
  terminal: defaultOnError(boolean2().optional().default(false), () => false),
  session: defaultOnError(zClientSessionCapabilities.nullish(), () => {
    return;
  }),
  subagents: defaultOnError(zSubagentCapabilities.nullish(), () => {
    return;
  }),
  plan: defaultOnError(zPlanCapabilities.nullish(), () => {
    return;
  }),
  auth: defaultOnError(zAuthCapabilities.optional().default({ terminal: false }), () => ({ terminal: false })),
  elicitation: defaultOnError(zElicitationCapabilities.nullish(), () => {
    return;
  }),
  nes: defaultOnError(zClientNesCapabilities.nullish(), () => {
    return;
  }),
  positionEncodings: defaultOnError(vecSkipError(zPositionEncodingKind).optional(), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zInitializeRequest = object({
  protocolVersion: zProtocolVersion,
  clientCapabilities: defaultOnError(zClientCapabilities.optional().default({
    fs: { readTextFile: false, writeTextFile: false },
    terminal: false,
    auth: { terminal: false }
  }), () => ({
    fs: { readTextFile: false, writeTextFile: false },
    terminal: false,
    auth: { terminal: false }
  })),
  clientInfo: defaultOnError(zImplementation.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAuthenticateRequest = object({
  methodId: zAuthMethodId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zListProvidersRequest = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSetProviderRequest = object({
  providerId: zProviderId,
  apiType: zLlmProtocol,
  baseUrl: string2(),
  headers: record(string2(), string2()).optional(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zDisableProviderRequest = object({
  providerId: zProviderId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zLogoutRequest = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zHttpHeader = object({
  name: string2(),
  value: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zMcpServerHttp = object({
  name: string2(),
  url: string2(),
  headers: array(zHttpHeader),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zMcpServerSse = object({
  name: string2(),
  url: string2(),
  headers: array(zHttpHeader),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zMcpServerAcp = object({
  name: string2(),
  serverId: zMcpServerAcpId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zMcpServerStdio = object({
  name: string2(),
  command: string2(),
  args: array(string2()),
  env: array(zEnvVariable),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zMcpServer = union([
  zMcpServerHttp.and(object({
    type: literal("http")
  })),
  zMcpServerSse.and(object({
    type: literal("sse")
  })),
  zMcpServerAcp.and(object({
    type: literal("acp")
  })),
  zMcpServerStdio
]);
var zNewSessionRequest = object({
  cwd: string2(),
  additionalDirectories: defaultOnError(vecSkipError(string2()).optional(), () => []),
  mcpServers: requiredDefaultOnError(vecSkipError(zMcpServer), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zLoadSessionRequest = object({
  mcpServers: requiredDefaultOnError(vecSkipError(zMcpServer), () => []),
  cwd: string2(),
  additionalDirectories: defaultOnError(vecSkipError(string2()).optional(), () => []),
  sessionId: zSessionId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zListSessionsRequest = object({
  cwd: string2().nullish(),
  cursor: string2().nullish(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zDeleteSessionRequest = object({
  sessionId: zSessionId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zForkSessionRequest = object({
  sessionId: zSessionId,
  cwd: string2(),
  additionalDirectories: defaultOnError(vecSkipError(string2()).optional(), () => []),
  mcpServers: defaultOnError(vecSkipError(zMcpServer).optional(), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zResumeSessionRequest = object({
  sessionId: zSessionId,
  cwd: string2(),
  additionalDirectories: defaultOnError(vecSkipError(string2()).optional(), () => []),
  mcpServers: defaultOnError(vecSkipError(zMcpServer).optional(), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCloseSessionRequest = object({
  sessionId: zSessionId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSetSessionModeRequest = object({
  sessionId: zSessionId,
  modeId: zSessionModeId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSetSessionConfigOptionRequest = intersection(union([
  object({
    value: boolean2(),
    type: literal("boolean")
  }),
  object({
    value: zSessionConfigValueId
  })
]), object({
  sessionId: zSessionId,
  configId: zSessionConfigId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
}));
var zPromptRequest = object({
  sessionId: zSessionId,
  prompt: array(zContentBlock),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zWorkspaceFolder = object({
  uri: string2(),
  name: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesRepository = object({
  name: string2(),
  owner: string2(),
  remoteUrl: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zStartNesRequest = object({
  workspaceUri: defaultOnError(string2().nullish(), () => {
    return;
  }),
  workspaceFolders: array(zWorkspaceFolder).nullish(),
  repository: defaultOnError(zNesRepository.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesTriggerKind = union([
  literal("automatic"),
  literal("diagnostic"),
  literal("manual")
]);
var zNesRecentFile = object({
  uri: string2(),
  languageId: string2(),
  text: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesExcerpt = object({
  startLine: int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }),
  endLine: int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }),
  text: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesRelatedSnippet = object({
  uri: string2(),
  excerpts: array(zNesExcerpt),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesEditHistoryEntry = object({
  uri: string2(),
  diff: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesUserAction = object({
  action: string2(),
  uri: string2(),
  position: zPosition,
  timestampMs: number2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesOpenFile = object({
  uri: string2(),
  languageId: string2(),
  visibleRange: defaultOnError(zRange.nullish(), () => {
    return;
  }),
  lastFocusedMs: defaultOnError(number2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesDiagnosticSeverity = union([
  literal("error"),
  literal("warning"),
  literal("information"),
  literal("hint")
]);
var zNesDiagnostic = object({
  uri: string2(),
  range: zRange,
  severity: zNesDiagnosticSeverity,
  message: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesSuggestContext = object({
  recentFiles: array(zNesRecentFile).nullish(),
  relatedSnippets: array(zNesRelatedSnippet).nullish(),
  editHistory: array(zNesEditHistoryEntry).nullish(),
  userActions: array(zNesUserAction).nullish(),
  openFiles: array(zNesOpenFile).nullish(),
  diagnostics: array(zNesDiagnostic).nullish(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSuggestNesRequest = object({
  sessionId: zSessionId,
  uri: string2(),
  version: number2(),
  position: zPosition,
  selection: zRange.nullish(),
  triggerKind: zNesTriggerKind,
  context: zNesSuggestContext.nullish(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCloseNesRequest = object({
  sessionId: zSessionId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zClientRequest = object({
  id: zRequestId,
  method: string2(),
  params: union([
    zInitializeRequest,
    zAuthenticateRequest,
    zListProvidersRequest,
    zSetProviderRequest,
    zDisableProviderRequest,
    zLogoutRequest,
    zNewSessionRequest,
    zLoadSessionRequest,
    zListSessionsRequest,
    zDeleteSessionRequest,
    zForkSessionRequest,
    zResumeSessionRequest,
    zCloseSessionRequest,
    zSetSessionModeRequest,
    zSetSessionConfigOptionRequest,
    zPromptRequest,
    zStartNesRequest,
    zSuggestNesRequest,
    zCloseNesRequest,
    zExtRequest
  ]).nullish()
});
var zWriteTextFileResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zReadTextFileResponse = object({
  content: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zSelectedPermissionOutcome = object({
  optionId: zPermissionOptionId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zRequestPermissionOutcome = union([
  object({
    outcome: literal("cancelled")
  }),
  zSelectedPermissionOutcome.and(object({
    outcome: literal("selected")
  }))
]);
var zRequestPermissionResponse = object({
  outcome: zRequestPermissionOutcome,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zCreateTerminalResponse = object({
  terminalId: zTerminalId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zTerminalExitStatus = object({
  exitCode: defaultOnError(int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }).nullish(), () => {
    return;
  }),
  signal: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zTerminalOutputResponse = object({
  output: string2(),
  truncated: boolean2(),
  exitStatus: defaultOnError(zTerminalExitStatus.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zReleaseTerminalResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zWaitForTerminalExitResponse = object({
  exitCode: defaultOnError(int().gte(0).max(4294967295, {
    error: "Invalid value: Expected uint32 to be <= 4294967295"
  }).nullish(), () => {
    return;
  }),
  signal: defaultOnError(string2().nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zKillTerminalResponse = object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zElicitationContentValue = union([
  string2(),
  number2(),
  number2(),
  boolean2(),
  array(string2())
]);
var zElicitationAcceptAction = object({
  content: record(string2(), zElicitationContentValue).nullish()
});
var zCreateElicitationResponse = preserveCustomPayload(intersection(union([
  zElicitationAcceptAction.and(object({
    action: literal("accept")
  })),
  object({
    action: literal("decline")
  }),
  object({
    action: literal("cancel")
  }),
  excludeKnownTags(object({
    action: string2()
  }), "action", ["accept", "cancel", "decline"])
]), object({
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
})), "action", ["accept", "cancel", "decline"]);
var zMcpError = looseObject({
  code: int().min(-2147483648, {
    error: "Invalid value: Expected int32 to be >= -2147483648"
  }).max(2147483647, {
    error: "Invalid value: Expected int32 to be <= 2147483647"
  }),
  message: string2(),
  data: unknown().optional()
});
var zMessageMcpResponse = union([
  object({
    result: unknown(),
    _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
      return;
    })
  }),
  object({
    error: zMcpError,
    _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
      return;
    })
  })
]);
var zClientResponse = union([
  object({
    id: zRequestId,
    result: union([
      zWriteTextFileResponse,
      zReadTextFileResponse,
      zRequestPermissionResponse,
      zCreateTerminalResponse,
      zTerminalOutputResponse,
      zReleaseTerminalResponse,
      zWaitForTerminalExitResponse,
      zKillTerminalResponse,
      zCreateElicitationResponse,
      zMessageMcpResponse,
      zExtResponse
    ])
  }),
  object({
    id: zRequestId,
    error: zError
  })
]);
var zCancelNotification = object({
  sessionId: zSessionId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zDidOpenDocumentNotification = object({
  sessionId: zSessionId,
  uri: string2(),
  languageId: string2(),
  version: number2(),
  text: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zTextDocumentContentChangeEvent = object({
  range: zRange.nullish(),
  text: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zDidChangeDocumentNotification = object({
  sessionId: zSessionId,
  uri: string2(),
  version: number2(),
  contentChanges: requiredDefaultOnError(vecSkipError(zTextDocumentContentChangeEvent), () => []),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zDidCloseDocumentNotification = object({
  sessionId: zSessionId,
  uri: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zDidSaveDocumentNotification = object({
  sessionId: zSessionId,
  uri: string2(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zDidFocusDocumentNotification = object({
  sessionId: zSessionId,
  uri: string2(),
  version: number2(),
  position: zPosition,
  visibleRange: zRange,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zAcceptNesNotification = object({
  sessionId: zSessionId,
  id: zNesSuggestionId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zNesRejectReason = union([
  literal("rejected"),
  literal("ignored"),
  literal("replaced"),
  literal("cancelled")
]);
var zRejectNesNotification = object({
  sessionId: zSessionId,
  id: zNesSuggestionId,
  reason: defaultOnError(zNesRejectReason.nullish(), () => {
    return;
  }),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zMessageMcpNotification = object({
  serverId: zMcpServerAcpId,
  requestId: zMcpRequestId,
  method: string2(),
  params: record(string2(), unknown()).nullish(),
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});
var zClientNotification = object({
  method: string2(),
  params: union([
    zCancelNotification,
    zDidOpenDocumentNotification,
    zDidChangeDocumentNotification,
    zDidCloseDocumentNotification,
    zDidSaveDocumentNotification,
    zDidFocusDocumentNotification,
    zAcceptNesNotification,
    zRejectNesNotification,
    zMessageMcpNotification,
    zExtNotification
  ]).nullish()
});
var zCancelRequestNotification = object({
  requestId: zRequestId,
  _meta: defaultOnError(record(string2(), unknown()).nullish(), () => {
    return;
  })
});

// node_modules/@agentclientprotocol/sdk/dist/jsonrpc.js
var CANCEL_REQUEST_METHOD = "$/cancel_request";
function isRequestMessage(value) {
  return isJsonRpcEnvelope(value) && "id" in value && typeof value["method"] === "string" && isJsonRpcId(value["id"]);
}
function isResponseMessage(value) {
  if (!isJsonRpcEnvelope(value) || "method" in value) {
    return false;
  }
  if (!("id" in value) || !isJsonRpcId(value["id"])) {
    return false;
  }
  const hasResult = Object.hasOwn(value, "result");
  const hasError = Object.hasOwn(value, "error");
  if (hasResult === hasError) {
    return false;
  }
  return !hasError || isErrorResponse(value["error"]);
}
function isNotificationMessage(value) {
  return isJsonRpcEnvelope(value) && !("id" in value) && typeof value["method"] === "string";
}
function isRecord(value) {
  return typeof value === "object" && value !== null;
}
function isJsonRpcEnvelope(value) {
  return isRecord(value) && value["jsonrpc"] === "2.0";
}
function isJsonRpcId(value) {
  return value === null || typeof value === "string" || typeof value === "number" && Number.isFinite(value);
}
function isResponseShapedMessage(value) {
  return isRecord(value) && !("method" in value) && (("id" in value) || ("result" in value) || ("error" in value));
}
function isResponseBatch(batch) {
  let hasValidCall = false;
  let hasValidResponse = false;
  let hasCallShape = false;
  let hasResponseShape = false;
  for (const entry of batch) {
    hasValidCall ||= isRequestMessage(entry) || isNotificationMessage(entry);
    hasValidResponse ||= isResponseMessage(entry);
    if (!isRecord(entry)) {
      continue;
    }
    hasCallShape ||= "method" in entry;
    hasResponseShape ||= "result" in entry || "error" in entry;
  }
  if (hasValidCall) {
    return false;
  }
  if (hasValidResponse) {
    return true;
  }
  return hasResponseShape && !hasCallShape;
}
function cancelRequestId(params) {
  if (!isRecord(params) || !isJsonRpcId(params["requestId"])) {
    return;
  }
  return params["requestId"];
}
function isErrorResponse(value) {
  return isRecord(value) && typeof value["code"] === "number" && Number.isInteger(value["code"]) && typeof value["message"] === "string";
}
var Handled = {
  yes() {
    return { handled: true };
  },
  no(message, retry = false) {
    return { handled: false, message, retry };
  }
};
function rejectedPromise(error) {
  const promise = Promise.reject(error);
  promise.catch(() => {});
  return promise;
}
function errorDetails(error) {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "object" && error != null && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return;
}
function isZodError(error) {
  return typeof error === "object" && error !== null && "name" in error && error.name === "ZodError" && "issues" in error && Array.isArray(error.issues) && "format" in error && typeof error.format === "function";
}
function errorToResult(error) {
  if (error instanceof RequestError) {
    return error.toResult();
  }
  if (isZodError(error)) {
    return RequestError.invalidParams(error.format()).toResult();
  }
  const details = errorDetails(error);
  try {
    return RequestError.internalError(details ? JSON.parse(details) : {}).toResult();
  } catch {
    return RequestError.internalError({ details }).toResult();
  }
}
function requestCancelledError(reason) {
  if (reason instanceof RequestError && reason.code === -32800) {
    return reason;
  }
  return RequestError.requestCancelled(reason);
}
function errorToRequestResult(error, signal) {
  const requestCancelled = abortErrorToRequestCancelled(error, signal);
  return requestCancelled ? requestCancelled.toResult() : errorToResult(error);
}
function abortErrorToRequestCancelled(error, signal) {
  if (!signal.aborted || !isAbortError(error)) {
    return;
  }
  return requestCancelledError(signal.reason);
}
function isAbortError(error) {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const maybeAbortError = error;
  return maybeAbortError.name === "AbortError" || maybeAbortError.code === "ABORT_ERR";
}

class RequestResponder {
  id;
  sendResult;
  signal;
  finishRequest;
  didRespond = false;
  constructor(id, sendResult, signal = new AbortController().signal, finishRequest) {
    this.id = id;
    this.sendResult = sendResult;
    this.signal = signal;
    this.finishRequest = finishRequest;
  }
  get responded() {
    return this.didRespond;
  }
  respond(response) {
    return this.respondWithResult({ result: response ?? null });
  }
  respondWithError(error) {
    const errorResponse = error instanceof RequestError ? error.toErrorResponse() : error;
    return this.respondWithResult({ error: errorResponse });
  }
  respondWithResult(result) {
    if (this.didRespond) {
      return rejectedPromise(new Error("JSON-RPC request already responded"));
    }
    this.didRespond = true;
    return this.sendResult(result).finally(() => {
      this.finishRequest?.();
    });
  }
}
var requestBatchSizes = new WeakMap;
class HandlerRegistration {
  disposeHandler;
  active = true;
  constructor(disposeHandler) {
    this.disposeHandler = disposeHandler;
  }
  dispose() {
    if (!this.active) {
      return;
    }
    this.active = false;
    this.disposeHandler();
  }
  [Symbol.dispose]() {
    this.dispose();
  }
  runIndefinitely() {
    return this;
  }
}

class ConnectionContext {
  connection;
  constructor(connection) {
    this.connection = connection;
  }
  sendRequest(method, params, mapResponse, options) {
    return this.connection.sendRequest(method, params, mapResponse, options);
  }
  sendNotification(method, params) {
    return this.connection.sendNotification(method, params);
  }
  sendBatch(entries) {
    return this.connection.sendBatch(entries);
  }
  sendCancelRequest(requestId) {
    return this.connection.sendCancelRequest(requestId);
  }
  addDynamicHandler(handler) {
    return this.connection.addDynamicHandler(handler);
  }
  get signal() {
    return this.connection.signal;
  }
  get closed() {
    return this.connection.closed;
  }
}

class Connection {
  pendingResponses = new Map;
  incomingRequests = new Map;
  nextRequestId = 0;
  staticHandlers = [];
  dynamicHandlers = new Set;
  stream;
  writeQueue = Promise.resolve();
  abortController = new AbortController;
  closedPromise;
  retryQueue = [];
  context = new ConnectionContext(this);
  receiveReader;
  allowBatches = true;
  constructor(requestHandlerOrStream, notificationHandlerOrHandlers, streamOrOptions, options) {
    if (typeof requestHandlerOrStream === "function") {
      const requestHandler = requestHandlerOrStream;
      const notificationHandler = notificationHandlerOrHandlers;
      const stream = streamOrOptions;
      this.initialize(stream, [
        ...options?.handlers ?? [],
        this.legacyHandler(requestHandler, notificationHandler)
      ], options);
      return;
    }
    const stream = requestHandlerOrStream;
    const handlers = notificationHandlerOrHandlers;
    const connectionOptions = streamOrOptions;
    this.initialize(stream, [...connectionOptions?.handlers ?? [], ...handlers], connectionOptions);
  }
  static builder() {
    return new ConnectionBuilder;
  }
  runUntil(op) {
    let opSettled = false;
    const opPromise = Promise.resolve().then(() => op(this.context)).finally(() => {
      opSettled = true;
    });
    const closedPromise = this.closed.then(() => {
      if (opSettled) {
        return new Promise(() => {});
      }
      throw this.closedReason();
    });
    return Promise.race([opPromise, closedPromise]).finally(() => {
      opSettled = true;
      this.close();
    });
  }
  addDynamicHandler(handler) {
    this.dynamicHandlers.add(handler);
    if (this.retryQueue.length > 0) {
      for (const message of this.retryQueue.splice(0)) {
        this.processIncomingMessage(message).catch((error) => this.close(error));
      }
    }
    return new HandlerRegistration(() => {
      this.dynamicHandlers.delete(handler);
    });
  }
  get signal() {
    return this.abortController.signal;
  }
  get closed() {
    return this.closedPromise;
  }
  getContext() {
    return this.context;
  }
  sendRequest(method, params, mapResponse, options = {}) {
    if (this.abortController.signal.aborted) {
      return rejectedPromise(this.closedReason());
    }
    const request = this.prepareRequest(method, params, mapResponse, options);
    const requestSent = this.sendWireMessage(request.message);
    requestSent.catch(() => {});
    if (options.cancellationSignal?.aborted) {
      request.cancel();
    }
    return request.response;
  }
  sendBatch(entries) {
    if (this.abortController.signal.aborted) {
      return rejectedPromise(this.closedReason());
    }
    if (!this.allowBatches) {
      return rejectedPromise(new TypeError("JSON-RPC batches are not supported on this connection"));
    }
    if (entries.length === 0) {
      return rejectedPromise(new TypeError("JSON-RPC batch must contain at least one entry"));
    }
    const messages = [];
    const cancellations = [];
    const outputs = [];
    for (const entry of entries) {
      if (entry.kind === "notification") {
        messages.push({
          jsonrpc: "2.0",
          method: entry.method,
          params: entry.params
        });
        outputs.push(Promise.resolve(undefined));
        continue;
      }
      const request = this.prepareRequest(entry.method, entry.params, entry.mapResponse, entry.options);
      messages.push(request.message);
      outputs.push(request.response);
      cancellations.push({
        signal: entry.options?.cancellationSignal,
        cancel: request.cancel
      });
    }
    const batch = messages;
    const batchSent = this.sendWireMessage(batch);
    for (const cancellation of cancellations) {
      if (cancellation.signal?.aborted) {
        cancellation.cancel();
      }
    }
    const response = Promise.all([batchSent, ...outputs]).then(([, ...resolved]) => resolved);
    response.catch(() => {});
    return response;
  }
  sendCancelRequest(requestId) {
    return this.sendNotification(CANCEL_REQUEST_METHOD, { requestId });
  }
  sendNotification(method, params) {
    if (this.abortController.signal.aborted) {
      return rejectedPromise(this.closedReason());
    }
    return this.sendWireMessage({ jsonrpc: "2.0", method, params });
  }
  prepareRequest(method, params, mapResponse, options = {}) {
    const id = this.nextRequestId++;
    let cancel = () => {};
    const response = new Promise((resolve, reject) => {
      const pendingResponse = {
        resolve: (value) => {
          try {
            resolve(mapResponse ? mapResponse(value) : value);
          } catch (error) {
            reject(error);
          }
        },
        reject
      };
      cancel = () => {
        if (pendingResponse.cancellationSent) {
          return;
        }
        pendingResponse.cancellationSent = true;
        pendingResponse.cleanup?.();
        this.sendCancelRequest(id).catch(() => {});
      };
      options.cancellationSignal?.addEventListener("abort", cancel, {
        once: true
      });
      pendingResponse.cleanup = () => {
        options.cancellationSignal?.removeEventListener("abort", cancel);
      };
      this.pendingResponses.set(id, pendingResponse);
    });
    response.catch(() => {});
    return {
      message: { jsonrpc: "2.0", id, method, params },
      response,
      cancel: () => cancel()
    };
  }
  close(error) {
    if (this.abortController.signal.aborted) {
      return;
    }
    const closeError = error ?? new Error("ACP connection closed");
    this.abortController.abort(closeError);
    for (const pendingResponse of this.pendingResponses.values()) {
      pendingResponse.cleanup?.();
      pendingResponse.reject(closeError);
    }
    this.pendingResponses.clear();
    for (const controller of this.incomingRequests.values()) {
      controller.abort(closeError);
    }
    this.incomingRequests.clear();
    this.receiveReader?.cancel(closeError).catch(() => {});
  }
  initialize(stream, handlers, options) {
    this.stream = stream;
    this.staticHandlers = handlers;
    this.allowBatches = options?.allowBatches ?? true;
    this.closedPromise = new Promise((resolve) => {
      this.abortController.signal.addEventListener("abort", () => resolve());
    });
    this.receive();
  }
  legacyHandler(requestHandler, notificationHandler) {
    return {
      handleMessage: async (message, cx) => {
        if (message.kind === "request") {
          const result = await requestHandler(message.method, message.params, cx);
          await message.responder.respond(result);
        } else {
          await notificationHandler(message.method, message.params, cx);
        }
        return Handled.yes();
      }
    };
  }
  async receive() {
    let closeError = undefined;
    try {
      const reader = this.stream.readable.getReader();
      this.receiveReader = reader;
      try {
        while (!this.abortController.signal.aborted) {
          const { value: message, done } = await reader.read();
          if (this.abortController.signal.aborted) {
            break;
          }
          if (done) {
            break;
          }
          this.receiveWireMessage(message);
        }
      } finally {
        if (this.receiveReader === reader) {
          this.receiveReader = undefined;
        }
        reader.releaseLock();
      }
    } catch (error) {
      closeError = error;
    } finally {
      this.close(closeError);
    }
  }
  receiveWireMessage(message) {
    if (Array.isArray(message)) {
      if (!this.allowBatches) {
        this.close(new TypeError("JSON-RPC batches are not supported on this connection"));
        return;
      }
      this.receiveBatch(message);
      return;
    }
    if (!isRequestMessage(message) && !isNotificationMessage(message) && !isResponseShapedMessage(message)) {
      this.sendWireMessage(protocolErrorResponse(RequestError.invalidRequest(message))).catch(() => {});
      return;
    }
    this.receiveMessage(message);
  }
  receiveBatch(batch) {
    if (batch.length === 0) {
      this.sendWireMessage(protocolErrorResponse(RequestError.invalidRequest(batch))).catch(() => {});
      return;
    }
    const responseBatch = isResponseBatch(batch);
    const responseCount = responseBatch ? 0 : batch.reduce((count, message) => count + (isNotificationMessage(message) ? 0 : 1), 0);
    let remaining = responseCount;
    let remainingNotifications = batch.reduce((count, message) => count + (isNotificationMessage(message) ? 1 : 0), 0);
    let responseSent = false;
    const responses = [];
    const sendResponsesIfReady = async () => {
      if (responseSent || remaining !== 0 || remainingNotifications !== 0 || responses.length === 0) {
        return;
      }
      responseSent = true;
      await this.sendWireMessage(responses);
    };
    const collectResponse = async (response) => {
      responses.push(response);
      remaining -= 1;
      await sendResponsesIfReady();
    };
    for (const message of batch) {
      if (responseBatch) {
        if (isResponseShapedMessage(message)) {
          this.receiveMessage(message);
        }
        continue;
      }
      if (!isRequestMessage(message) && !isNotificationMessage(message)) {
        collectResponse(protocolErrorResponse(RequestError.invalidRequest(message))).catch(() => {});
        continue;
      }
      const processing = this.receiveMessage(message, isRequestMessage(message) ? collectResponse : undefined, batch.length);
      if (isNotificationMessage(message)) {
        processing.finally(() => {
          remainingNotifications -= 1;
          sendResponsesIfReady().catch((error) => this.close(error));
        });
      }
    }
  }
  receiveMessage(message, sendResponse, batchSize) {
    if (this.abortController.signal.aborted) {
      return Promise.resolve();
    }
    if (!isRecord(message)) {
      console.error("Invalid message", { message });
      return Promise.resolve();
    }
    if ("method" in message) {
      if (!("id" in message)) {
        this.handleProtocolNotification(message);
      }
      return this.processIncomingMessage(this.toIncomingMessage(message, sendResponse, batchSize)).catch((error) => this.close(error));
    } else if ("id" in message) {
      this.handleResponse(message);
    } else {
      console.error("Invalid message", { message });
    }
    return Promise.resolve();
  }
  async processIncomingMessage(message) {
    if (this.abortController.signal.aborted) {
      return;
    }
    let current = message;
    let retry = false;
    try {
      for (const handler of [
        ...this.staticHandlers,
        ...this.dynamicHandlers.values()
      ]) {
        if (this.abortController.signal.aborted) {
          return;
        }
        const result = await handler.handleMessage(current, this.context) ?? {
          handled: true
        };
        if (result.handled) {
          return;
        }
        current = result.message ?? current;
        retry = retry || Boolean(result.retry);
      }
      if (retry) {
        this.retryQueue.push(current);
      } else if (current.kind === "request") {
        await current.responder.respondWithError(RequestError.methodNotFound(current.method));
      }
    } catch (error) {
      if (this.abortController.signal.aborted) {
        return;
      }
      if (current.kind === "request" && !current.responder.responded) {
        await current.responder.respondWithResult(errorToRequestResult(error, current.responder.signal));
      } else {
        const response = errorToResult(error);
        if ("error" in response) {
          console.error("Error handling notification", message.raw, response.error);
        }
      }
    }
  }
  toIncomingMessage(message, sendResponse, batchSize) {
    if ("id" in message) {
      const abortController = new AbortController;
      this.incomingRequests.set(message.id, abortController);
      const finishRequest = () => {
        if (this.incomingRequests.get(message.id) === abortController) {
          this.incomingRequests.delete(message.id);
        }
      };
      const responder = new RequestResponder(message.id, (result) => {
        const response = {
          jsonrpc: "2.0",
          id: message.id,
          ...result
        };
        return sendResponse ? sendResponse(response) : this.sendWireMessage(response);
      }, abortController.signal, finishRequest);
      if (batchSize !== undefined) {
        requestBatchSizes.set(responder, batchSize);
      }
      return {
        kind: "request",
        method: message.method,
        params: message.params,
        raw: message,
        signal: abortController.signal,
        responder
      };
    }
    return {
      kind: "notification",
      method: message.method,
      params: message.params,
      raw: message
    };
  }
  handleResponse(response) {
    const pendingResponse = this.pendingResponses.get(response.id);
    if (pendingResponse) {
      this.pendingResponses.delete(response.id);
      pendingResponse.cleanup?.();
      if (!isResponseMessage(response)) {
        pendingResponse.reject(RequestError.invalidRequest(response));
      } else if ("result" in response) {
        pendingResponse.resolve(response.result);
      } else {
        const { code, message, data } = response.error;
        pendingResponse.reject(new RequestError(code, message, data));
      }
    } else {
      console.error("Got response to unknown request", response.id);
    }
  }
  handleProtocolNotification(message) {
    if (message.method !== CANCEL_REQUEST_METHOD) {
      return;
    }
    const requestId = cancelRequestId(message.params);
    if (requestId === undefined) {
      return;
    }
    const controller = this.incomingRequests.get(requestId);
    if (!controller || controller.signal.aborted) {
      return;
    }
    controller.abort(RequestError.requestCancelled({ requestId }));
  }
  closedReason() {
    return this.abortController.signal.reason ?? new Error("ACP connection closed");
  }
  async sendWireMessage(message) {
    if (this.abortController.signal.aborted) {
      return rejectedPromise(this.closedReason());
    }
    this.writeQueue = this.writeQueue.then(async () => {
      if (this.abortController.signal.aborted) {
        throw this.closedReason();
      }
      const writer = this.stream.writable.getWriter();
      try {
        await writer.write(message);
      } finally {
        writer.releaseLock();
      }
    }).catch((error) => {
      this.close(error);
      throw error;
    });
    return this.writeQueue;
  }
}

class ConnectionBuilder {
  handlers = [];
  connectionName;
  name(name) {
    this.connectionName = name;
    return this;
  }
  withHandler(handler) {
    this.handlers.push(handler);
    return this;
  }
  onReceiveMessage(handler) {
    return this.withHandler({
      handleMessage: async (message, cx) => await handler(message, cx) ?? Handled.no(message),
      describe: () => this.connectionName ?? "onReceiveMessage"
    });
  }
  onReceiveRequest(method, parse, handler) {
    return this.withHandler({
      handleMessage: async (message, cx) => {
        if (message.kind !== "request" || message.method !== method) {
          return Handled.no(message);
        }
        const request = parse(message.params);
        return await handler(request, message.responder, cx) ?? Handled.yes();
      },
      describe: () => `${this.connectionName ?? "request"}:${method}`
    });
  }
  onReceiveNotification(method, parse, handler) {
    return this.withHandler({
      handleMessage: async (message, cx) => {
        if (message.kind !== "notification" || message.method !== method) {
          return Handled.no(message);
        }
        const notification = parse(message.params);
        return await handler(notification, cx) ?? Handled.yes();
      },
      describe: () => `${this.connectionName ?? "notification"}:${method}`
    });
  }
  connect(stream, options) {
    return new Connection(stream, this.handlers, options);
  }
  connectWith(stream, op, options) {
    return this.connect(stream, options).runUntil(op);
  }
}

class RequestError extends Error {
  code;
  data;
  constructor(code, message, data) {
    super(message);
    this.code = code;
    this.name = "RequestError";
    this.data = data;
  }
  static parseError(data, additionalMessage) {
    return new RequestError(-32700, `Parse error${additionalMessage ? `: ${additionalMessage}` : ""}`, data);
  }
  static invalidRequest(data, additionalMessage) {
    return new RequestError(-32600, `Invalid request${additionalMessage ? `: ${additionalMessage}` : ""}`, data);
  }
  static methodNotFound(method) {
    return new RequestError(-32601, `"Method not found": ${method}`, {
      method
    });
  }
  static invalidParams(data, additionalMessage) {
    return new RequestError(-32602, `Invalid params${additionalMessage ? `: ${additionalMessage}` : ""}`, data);
  }
  static internalError(data, additionalMessage) {
    return new RequestError(-32603, `Internal error${additionalMessage ? `: ${additionalMessage}` : ""}`, data);
  }
  static requestCancelled(data, additionalMessage) {
    return new RequestError(-32800, `Request cancelled${additionalMessage ? `: ${additionalMessage}` : ""}`, data);
  }
  static authRequired(data, additionalMessage) {
    return new RequestError(-32000, `Authentication required${additionalMessage ? `: ${additionalMessage}` : ""}`, data);
  }
  static resourceNotFound(uri) {
    return new RequestError(-32002, `Resource not found${uri ? `: ${uri}` : ""}`, uri && { uri });
  }
  toResult() {
    return {
      error: {
        code: this.code,
        message: this.message,
        data: this.data
      }
    };
  }
  toErrorResponse() {
    return {
      code: this.code,
      message: this.message,
      data: this.data
    };
  }
}
function protocolErrorResponse(error) {
  return {
    jsonrpc: "2.0",
    id: null,
    error: error.toErrorResponse()
  };
}

// node_modules/@agentclientprotocol/sdk/dist/stream-limits.js
var DEFAULT_MAX_MESSAGE_BYTES = 32 * 1024 * 1024;

class MessageTooLargeError extends Error {
  maxMessageBytes;
  constructor(maxMessageBytes) {
    super(`Incoming ACP data exceeds the configured ${maxMessageBytes} byte limit`);
    this.maxMessageBytes = maxMessageBytes;
    this.name = "MessageTooLargeError";
  }
}
function resolveMaxMessageBytes(value) {
  const maxMessageBytes = value ?? DEFAULT_MAX_MESSAGE_BYTES;
  if (!Number.isSafeInteger(maxMessageBytes) || maxMessageBytes <= 0) {
    throw new RangeError("maxMessageBytes must be a positive safe integer");
  }
  return maxMessageBytes;
}

class MessageBuffer {
  #buffer = new Uint8Array(0);
  #length = 0;
  #maxMessageBytes;
  constructor(maxMessageBytes) {
    this.#maxMessageBytes = resolveMaxMessageBytes(maxMessageBytes);
  }
  get byteLength() {
    return this.#length;
  }
  get lastByte() {
    return this.#buffer[this.#length - 1];
  }
  #checkAppend(byteLength) {
    if (byteLength > this.#maxMessageBytes - this.#length) {
      this.clear();
      throw new MessageTooLargeError(this.#maxMessageBytes);
    }
  }
  append(bytes) {
    this.#checkAppend(bytes.byteLength);
    const length = this.#length + bytes.byteLength;
    if (length > this.#buffer.byteLength) {
      const capacity = Math.min(this.#maxMessageBytes, Math.max(length, this.#buffer.byteLength * 2, 1024));
      const buffer = new Uint8Array(capacity);
      buffer.set(this.#buffer.subarray(0, this.#length));
      this.#buffer = buffer;
    }
    this.#buffer.set(bytes, this.#length);
    this.#length = length;
  }
  take() {
    const bytes = this.#buffer.subarray(0, this.#length);
    this.clear();
    return bytes;
  }
  clear() {
    this.#buffer = new Uint8Array(0);
    this.#length = 0;
  }
}

// node_modules/@agentclientprotocol/sdk/dist/line-buffer.js
var newline = 10;

class LineBuffer {
  #pending;
  #maxMessageBytes;
  constructor(maxMessageBytes) {
    this.#maxMessageBytes = resolveMaxMessageBytes(maxMessageBytes);
    this.#pending = new MessageBuffer(Math.min(Number.MAX_SAFE_INTEGER, this.#maxMessageBytes + 1));
  }
  *push(chunk) {
    let start = 0;
    let newlineIndex = chunk.indexOf(newline, start);
    while (newlineIndex !== -1) {
      yield this.#takeLine(chunk.subarray(start, newlineIndex));
      start = newlineIndex + 1;
      newlineIndex = chunk.indexOf(newline, start);
    }
    if (start < chunk.byteLength) {
      const tail = chunk.subarray(start);
      this.#checkLine(tail);
      this.#pending.append(tail);
    }
  }
  flush() {
    if (this.#pending.byteLength === 0) {
      return;
    }
    return stripCarriageReturn(this.#pending.take());
  }
  clear() {
    this.#pending.clear();
  }
  #takeLine(tail) {
    this.#checkLine(tail);
    if (this.#pending.byteLength === 0) {
      return stripCarriageReturn(tail);
    }
    this.#pending.append(tail);
    return stripCarriageReturn(this.#pending.take());
  }
  #checkLine(tail) {
    const lastByte = tail.byteLength > 0 ? tail[tail.byteLength - 1] : this.#pending.lastByte;
    const byteLength = this.#pending.byteLength + tail.byteLength - (lastByte === 13 ? 1 : 0);
    if (byteLength > this.#maxMessageBytes) {
      this.clear();
      throw new MessageTooLargeError(this.#maxMessageBytes);
    }
  }
}
function stripCarriageReturn(line) {
  return line[line.byteLength - 1] === 13 ? line.subarray(0, -1) : line;
}

// node_modules/@agentclientprotocol/sdk/dist/stream.js
function ndJsonStream(output, input, options = {}) {
  const maxMessageBytes = resolveMaxMessageBytes(options.maxMessageBytes);
  const textEncoder = new TextEncoder;
  const textDecoder = new TextDecoder;
  let cancelled = false;
  let inputReader;
  let outputWrite = Promise.resolve();
  const writeJson = (message) => {
    const content = JSON.stringify(message) + `
`;
    const write = outputWrite.then(async () => {
      const writer = output.getWriter();
      try {
        await writer.write(textEncoder.encode(content));
      } finally {
        writer.releaseLock();
      }
    });
    outputWrite = write.catch(() => {});
    return write;
  };
  const readable = new ReadableStream({
    async start(controller) {
      const lines = new LineBuffer(maxMessageBytes);
      const enqueueLine = async (lineBytes) => {
        const trimmedLine = textDecoder.decode(lineBytes).trim();
        if (!trimmedLine) {
          return;
        }
        let message;
        try {
          message = JSON.parse(trimmedLine);
        } catch {
          await writeJson(protocolErrorResponse(RequestError.parseError()));
          return;
        }
        if (isRecord(message) || Array.isArray(message)) {
          controller.enqueue(message);
        } else {
          await writeJson(protocolErrorResponse(RequestError.invalidRequest(message)));
        }
      };
      const reader = input.getReader();
      inputReader = reader;
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (cancelled) {
            return;
          }
          if (done) {
            break;
          }
          if (!value) {
            continue;
          }
          for (const line of lines.push(value)) {
            await enqueueLine(line);
            if (cancelled) {
              return;
            }
          }
        }
        if (cancelled) {
          return;
        }
        const lastLine = lines.flush();
        if (lastLine) {
          await enqueueLine(lastLine);
        }
      } catch (err) {
        if (cancelled) {
          return;
        }
        controller.error(err);
        reader.cancel(err).catch(() => {});
        return;
      } finally {
        lines.clear();
        if (inputReader === reader) {
          inputReader = undefined;
        }
        reader.releaseLock();
      }
      if (cancelled) {
        return;
      }
      controller.close();
    },
    cancel(reason) {
      cancelled = true;
      return inputReader?.cancel(reason);
    }
  });
  const writable = new WritableStream({
    write(message) {
      return writeJson(message);
    }
  });
  return { readable, writable };
}

// node_modules/@agentclientprotocol/sdk/dist/schema/guards.gen.js
var zGuardCreateElicitationRequestForm = zElicitationFormMode.and(object({ mode: literal("form") })).and(object({ message: string2() }));
var zGuardCreateElicitationRequestUrl = zElicitationUrlMode.and(object({ mode: literal("url") })).and(object({ message: string2() }));
var zGuardCreateElicitationRequestCustom = union([zElicitationSessionScope, zElicitationRequestScope]).and(object({ message: string2() }));
var zGuardElicitationPropertySchemaString = zStringPropertySchema.and(object({ type: literal("string") }));
var zGuardElicitationPropertySchemaNumber = zNumberPropertySchema.and(object({ type: literal("number") }));
var zGuardElicitationPropertySchemaInteger = zIntegerPropertySchema.and(object({ type: literal("integer") }));
var zGuardElicitationPropertySchemaBoolean = zBooleanPropertySchema.and(object({ type: literal("boolean") }));
var zGuardElicitationPropertySchemaArray = zMultiSelectPropertySchema.and(object({ type: literal("array") }));
var zGuardMultiSelectItemsString = zStringMultiSelectItems.and(object({ type: literal("string") }));
var zGuardStateUpdateRunning = zRunningStateUpdate.and(object({ state: literal("running") }));
var zGuardStateUpdateIdle = zIdleStateUpdate.and(object({ state: literal("idle") }));
var zGuardStateUpdateRequiresAction = zRequiresActionStateUpdate.and(object({ state: literal("requires_action") }));
var zGuardStateUpdateUnknown = zUnknownStateUpdate.and(object({ state: literal("unknown") }));
var zGuardCreateElicitationResponseAccept = zElicitationAcceptAction.and(object({ action: literal("accept") }));
var zGuardCreateElicitationResponseDecline = object({
  action: literal("decline")
});
var zGuardCreateElicitationResponseCancel = object({
  action: literal("cancel")
});
// node_modules/@agentclientprotocol/sdk/dist/acp.js
function ndJsonStream2(output, input, options) {
  return ndJsonStream(output, input, options);
}
function emptyObjectResponse(response) {
  return response ?? {};
}
function isStream(value) {
  return typeof value === "object" && value !== null && "readable" in value && "writable" in value;
}
function memoryStreamPair() {
  const leftToRight = new TransformStream;
  const rightToLeft = new TransformStream;
  return [
    {
      readable: rightToLeft.readable,
      writable: leftToRight.writable
    },
    {
      readable: leftToRight.readable,
      writable: rightToLeft.writable
    }
  ];
}
var methods = {
  agent: {
    initialize: AGENT_METHODS.initialize,
    authenticate: AGENT_METHODS.authenticate,
    logout: AGENT_METHODS.logout,
    providers: {
      list: AGENT_METHODS.providers_list,
      set: AGENT_METHODS.providers_set,
      disable: AGENT_METHODS.providers_disable
    },
    session: {
      new: AGENT_METHODS.session_new,
      load: AGENT_METHODS.session_load,
      list: AGENT_METHODS.session_list,
      delete: AGENT_METHODS.session_delete,
      fork: AGENT_METHODS.session_fork,
      resume: AGENT_METHODS.session_resume,
      close: AGENT_METHODS.session_close,
      setMode: AGENT_METHODS.session_set_mode,
      setConfigOption: AGENT_METHODS.session_set_config_option,
      prompt: AGENT_METHODS.session_prompt,
      cancel: AGENT_METHODS.session_cancel
    },
    nes: {
      start: AGENT_METHODS.nes_start,
      suggest: AGENT_METHODS.nes_suggest,
      accept: AGENT_METHODS.nes_accept,
      reject: AGENT_METHODS.nes_reject,
      close: AGENT_METHODS.nes_close
    },
    document: {
      didOpen: AGENT_METHODS.document_did_open,
      didChange: AGENT_METHODS.document_did_change,
      didClose: AGENT_METHODS.document_did_close,
      didSave: AGENT_METHODS.document_did_save,
      didFocus: AGENT_METHODS.document_did_focus
    }
  },
  client: {
    session: {
      requestPermission: CLIENT_METHODS.session_request_permission,
      update: CLIENT_METHODS.session_update
    },
    fs: {
      writeTextFile: CLIENT_METHODS.fs_write_text_file,
      readTextFile: CLIENT_METHODS.fs_read_text_file
    },
    terminal: {
      create: CLIENT_METHODS.terminal_create,
      output: CLIENT_METHODS.terminal_output,
      release: CLIENT_METHODS.terminal_release,
      waitForExit: CLIENT_METHODS.terminal_wait_for_exit,
      kill: CLIENT_METHODS.terminal_kill
    },
    elicitation: {
      create: CLIENT_METHODS.elicitation_create,
      complete: CLIENT_METHODS.elicitation_complete
    }
  },
  protocol: {
    cancelRequest: PROTOCOL_METHODS.cancel_request
  }
};
var startActiveSession = Symbol("startActiveSession");

class AcpContext {
  cx;
  currentRequestId;
  constructor(cx, currentRequestId) {
    this.cx = cx;
    this.currentRequestId = currentRequestId;
  }
  get requestId() {
    return this.currentRequestId;
  }
  get connectionContext() {
    return this.cx;
  }
  sendRequest(method, params, mapResponse, options) {
    return this.cx.sendRequest(method, params, mapResponse, options);
  }
  sendNotification(method, params) {
    return this.cx.sendNotification(method, params);
  }
  addDynamicHandler(handler) {
    return this.cx.addDynamicHandler(handler);
  }
}

class AgentContext extends AcpContext {
  constructor(cx, requestId) {
    super(cx, requestId);
  }
  static create(cx, requestId) {
    return new AgentContext(cx, requestId);
  }
  request(method, params, options) {
    const spec = clientRequestSpecsByMethod[method];
    return this.sendRequest(method, params, spec?.mapResponse, options);
  }
  notify(method, params) {
    return this.sendNotification(method, params);
  }
}

class ClientContext extends AcpContext {
  constructor(cx, requestId) {
    super(cx, requestId);
  }
  static create(cx, requestId) {
    return new ClientContext(cx, requestId);
  }
  [startActiveSession](params, options) {
    return this.sendRequest(AGENT_METHODS.session_new, params, (response) => this.attachSession(response), options);
  }
  buildSession(cwdOrRequest) {
    if (typeof cwdOrRequest === "string") {
      return SessionBuilder.create(this, {
        cwd: cwdOrRequest,
        mcpServers: []
      });
    }
    return SessionBuilder.create(this, cwdOrRequest);
  }
  attachSession(response) {
    const updates = new AsyncQueue;
    const closeSignal = this.connectionContext.signal;
    const failUpdatesOnClose = () => {
      updates.fail(closeSignal.reason ?? new Error("ACP connection closed"));
    };
    if (closeSignal.aborted) {
      failUpdatesOnClose();
    } else {
      closeSignal.addEventListener("abort", failUpdatesOnClose);
    }
    const sessionRegistration = sessionUpdateRouter(this.connectionContext).attach(response, updates);
    const closeRegistration = new HandlerRegistration(() => {
      closeSignal.removeEventListener("abort", failUpdatesOnClose);
    });
    return ActiveSession.create(this, response, updates, [
      sessionRegistration,
      closeRegistration
    ]);
  }
  request(method, params, options) {
    const spec = agentRequestSpecsByMethod[method];
    return this.sendRequest(method, params, spec?.mapResponse, options);
  }
  notify(method, params) {
    return this.sendNotification(method, params);
  }
}

class AcpConnectionHandle {
  connection;
  constructor(connection) {
    this.connection = connection;
  }
  get signal() {
    return this.connection.signal;
  }
  get closed() {
    return this.connection.closed;
  }
  close(error) {
    this.connection.close(error);
  }
}

class AgentConnectionHandle extends AcpConnectionHandle {
  connectHandlers;
  client;
  didStartConnectHandlers = false;
  constructor(connection, connectHandlers = []) {
    super(connection);
    this.connectHandlers = connectHandlers;
    this.client = AgentContext.create(connection.getContext());
  }
  startConnectHandlers() {
    if (this.didStartConnectHandlers) {
      return;
    }
    this.didStartConnectHandlers = true;
    runConnectHandlers(this, this.connectHandlers);
  }
}

class ClientConnectionHandle extends AcpConnectionHandle {
  connectHandlers;
  agent;
  didStartConnectHandlers = false;
  constructor(connection, connectHandlers = []) {
    super(connection);
    this.connectHandlers = connectHandlers;
    this.agent = ClientContext.create(connection.getContext());
  }
  startConnectHandlers() {
    if (this.didStartConnectHandlers) {
      return;
    }
    this.didStartConnectHandlers = true;
    runConnectHandlers(this, this.connectHandlers);
  }
}
function agentConnection(connection, connectHandlers = []) {
  return new AgentConnectionHandle(connection, connectHandlers);
}
function clientConnection(connection, connectHandlers = []) {
  return new ClientConnectionHandle(connection, connectHandlers);
}

class AsyncQueue {
  values = [];
  waiters = [];
  failed = false;
  failure;
  enqueue(value) {
    if (this.failed) {
      return;
    }
    const waiter = this.waiters.shift();
    if (waiter) {
      waiter.resolve(value);
    } else {
      this.values.push({ kind: "value", value });
    }
  }
  reject(error) {
    if (this.failed) {
      return;
    }
    if (this.waiters.length > 0) {
      for (const waiter of this.waiters.splice(0)) {
        waiter.reject(error);
      }
      return;
    }
    this.values.push({ kind: "error", error });
  }
  clearErrors() {
    this.values = this.values.filter((entry) => entry.kind === "value");
  }
  fail(error) {
    if (this.failed) {
      return;
    }
    this.failed = true;
    this.failure = error;
    for (const waiter of this.waiters.splice(0)) {
      waiter.reject(error);
    }
  }
  next() {
    if (this.values.length > 0) {
      const entry = this.values.shift();
      if (entry.kind === "error") {
        return Promise.reject(entry.error);
      }
      return Promise.resolve(entry.value);
    }
    if (this.failed) {
      return Promise.reject(this.failure);
    }
    return new Promise((resolve, reject) => {
      this.waiters.push({ resolve, reject });
    });
  }
}
function cloneNewSessionRequest(request) {
  return {
    ...request,
    additionalDirectories: request.additionalDirectories ? [...request.additionalDirectories] : undefined,
    mcpServers: [...request.mcpServers]
  };
}

class SessionBuilder {
  cx;
  request;
  constructor(cx, request) {
    this.cx = cx;
    this.request = cloneNewSessionRequest(request);
  }
  static create(cx, request) {
    return new SessionBuilder(cx, request);
  }
  toRequest() {
    return cloneNewSessionRequest(this.request);
  }
  withAdditionalDirectories(additionalDirectories) {
    this.request = {
      ...this.request,
      additionalDirectories: [...additionalDirectories]
    };
    return this;
  }
  withMcpServer(mcpServer) {
    this.request = {
      ...this.request,
      mcpServers: [...this.request.mcpServers, mcpServer]
    };
    return this;
  }
  async start(options) {
    return this.cx[startActiveSession](this.toRequest(), options);
  }
  async withSession(op) {
    const session = await this.start();
    try {
      return await op(session);
    } finally {
      session.dispose();
    }
  }
}

class ActiveSession {
  cx;
  sessionResponse;
  updates;
  registrations;
  constructor(cx, sessionResponse, updates, registrations) {
    this.cx = cx;
    this.sessionResponse = sessionResponse;
    this.updates = updates;
    this.registrations = registrations;
  }
  static create(cx, sessionResponse, updates, registrations) {
    return new ActiveSession(cx, sessionResponse, updates, registrations);
  }
  get sessionId() {
    return this.sessionResponse.sessionId;
  }
  get modes() {
    return this.sessionResponse.modes;
  }
  get meta() {
    return this.sessionResponse._meta;
  }
  get newSessionResponse() {
    return this.sessionResponse;
  }
  prompt(prompt, options) {
    this.updates.clearErrors();
    const response = this.cx.request(AGENT_METHODS.session_prompt, {
      sessionId: this.sessionId,
      prompt: this.promptBlocks(prompt)
    }, options);
    response.then((value) => {
      this.updates.enqueue({
        kind: "stop",
        response: value,
        stopReason: value.stopReason
      });
    }, (error) => {
      this.updates.reject(error);
    });
    return response;
  }
  nextUpdate() {
    return this.updates.next();
  }
  async readText() {
    let output = "";
    for (;; ) {
      const message = await this.nextUpdate();
      if (message.kind === "stop") {
        return output;
      }
      const { update } = message;
      if (update.sessionUpdate === "agent_message_chunk" && update.content.type === "text") {
        output += update.content.text;
      }
    }
  }
  dispose() {
    for (const registration of this.registrations.splice(0)) {
      registration.dispose();
    }
    this.updates.fail(new Error("Active session disposed"));
  }
  [Symbol.dispose]() {
    this.dispose();
  }
  promptBlocks(prompt) {
    if (typeof prompt === "string") {
      return [{ type: "text", text: prompt }];
    }
    if (Array.isArray(prompt)) {
      return prompt;
    }
    return [prompt];
  }
}
function parseParams(parser, params) {
  if (!parser) {
    return params;
  }
  if (typeof parser === "function") {
    return parser(params);
  }
  return parser.parse(params);
}
function requestSpec(method, params, mapResponse) {
  return { method, params, mapResponse };
}
function notificationSpec(method, params) {
  return { method, params };
}
function registerAppRequest(builder, spec, context, handler) {
  builder.onReceiveRequest(spec.method, (params) => parseParams(spec.params, params), async (params, responder, cx) => {
    const response = await handler(context(params, cx, responder.signal, responder.id));
    await responder.respond(spec.mapResponse ? spec.mapResponse(response) : response);
  });
}
function registerAppNotification(builder, spec, context, handler) {
  builder.onReceiveNotification(spec.method, (params) => parseParams(spec.params, params), (params, cx) => handler(context(params, cx, cx.signal)));
}
function specsByMethod(specs) {
  const byMethod = {};
  for (const spec of Object.values(specs)) {
    byMethod[spec.method] = spec;
  }
  return byMethod;
}
var agentRequestSpecs = {
  initialize: requestSpec(AGENT_METHODS.initialize, zInitializeRequest),
  newSession: requestSpec(AGENT_METHODS.session_new, zNewSessionRequest),
  loadSession: requestSpec(AGENT_METHODS.session_load, zLoadSessionRequest, emptyObjectResponse),
  unstable_forkSession: requestSpec(AGENT_METHODS.session_fork, zForkSessionRequest),
  listSessions: requestSpec(AGENT_METHODS.session_list, zListSessionsRequest),
  deleteSession: requestSpec(AGENT_METHODS.session_delete, zDeleteSessionRequest, emptyObjectResponse),
  resumeSession: requestSpec(AGENT_METHODS.session_resume, zResumeSessionRequest),
  closeSession: requestSpec(AGENT_METHODS.session_close, zCloseSessionRequest, emptyObjectResponse),
  setSessionMode: requestSpec(AGENT_METHODS.session_set_mode, zSetSessionModeRequest, emptyObjectResponse),
  setSessionConfigOption: requestSpec(AGENT_METHODS.session_set_config_option, zSetSessionConfigOptionRequest),
  authenticate: requestSpec(AGENT_METHODS.authenticate, zAuthenticateRequest, emptyObjectResponse),
  unstable_listProviders: requestSpec(AGENT_METHODS.providers_list, zListProvidersRequest),
  unstable_setProvider: requestSpec(AGENT_METHODS.providers_set, zSetProviderRequest, emptyObjectResponse),
  unstable_disableProvider: requestSpec(AGENT_METHODS.providers_disable, zDisableProviderRequest, emptyObjectResponse),
  logout: requestSpec(AGENT_METHODS.logout, zLogoutRequest, emptyObjectResponse),
  prompt: requestSpec(AGENT_METHODS.session_prompt, zPromptRequest),
  unstable_startNes: requestSpec(AGENT_METHODS.nes_start, zStartNesRequest),
  unstable_suggestNes: requestSpec(AGENT_METHODS.nes_suggest, zSuggestNesRequest),
  unstable_closeNes: requestSpec(AGENT_METHODS.nes_close, zCloseNesRequest, emptyObjectResponse)
};
var agentNotificationSpecs = {
  cancel: notificationSpec(AGENT_METHODS.session_cancel, zCancelNotification),
  unstable_didOpenDocument: notificationSpec(AGENT_METHODS.document_did_open, zDidOpenDocumentNotification),
  unstable_didChangeDocument: notificationSpec(AGENT_METHODS.document_did_change, zDidChangeDocumentNotification),
  unstable_didCloseDocument: notificationSpec(AGENT_METHODS.document_did_close, zDidCloseDocumentNotification),
  unstable_didSaveDocument: notificationSpec(AGENT_METHODS.document_did_save, zDidSaveDocumentNotification),
  unstable_didFocusDocument: notificationSpec(AGENT_METHODS.document_did_focus, zDidFocusDocumentNotification),
  unstable_acceptNes: notificationSpec(AGENT_METHODS.nes_accept, zAcceptNesNotification),
  unstable_rejectNes: notificationSpec(AGENT_METHODS.nes_reject, zRejectNesNotification)
};
var clientRequestSpecs = {
  requestPermission: requestSpec(CLIENT_METHODS.session_request_permission, zRequestPermissionRequest),
  writeTextFile: requestSpec(CLIENT_METHODS.fs_write_text_file, zWriteTextFileRequest, emptyObjectResponse),
  readTextFile: requestSpec(CLIENT_METHODS.fs_read_text_file, zReadTextFileRequest),
  createTerminal: requestSpec(CLIENT_METHODS.terminal_create, zCreateTerminalRequest),
  terminalOutput: requestSpec(CLIENT_METHODS.terminal_output, zTerminalOutputRequest),
  releaseTerminal: requestSpec(CLIENT_METHODS.terminal_release, zReleaseTerminalRequest, emptyObjectResponse),
  waitForTerminalExit: requestSpec(CLIENT_METHODS.terminal_wait_for_exit, zWaitForTerminalExitRequest),
  killTerminal: requestSpec(CLIENT_METHODS.terminal_kill, zKillTerminalRequest, emptyObjectResponse),
  createElicitation: requestSpec(CLIENT_METHODS.elicitation_create, zCreateElicitationRequest)
};
var clientNotificationSpecs = {
  sessionUpdate: notificationSpec(CLIENT_METHODS.session_update, zSessionNotification),
  completeElicitation: notificationSpec(CLIENT_METHODS.elicitation_complete, zCompleteElicitationNotification)
};
var agentRequestSpecsByMethod = specsByMethod(agentRequestSpecs);
var agentNotificationSpecsByMethod = specsByMethod(agentNotificationSpecs);
var clientRequestSpecsByMethod = specsByMethod(clientRequestSpecs);
var clientNotificationSpecsByMethod = specsByMethod(clientNotificationSpecs);
function clientRequestContext(params, agent, signal, requestId) {
  return {
    params,
    requestId,
    signal,
    agent
  };
}
function clientNotificationContext(params, agent, signal) {
  return {
    params,
    signal,
    agent
  };
}

class SessionUpdateRouter {
  activeSessions = new Map;
  handleMessage(message) {
    if (message.kind !== "notification" || message.method !== CLIENT_METHODS.session_update) {
      return Handled.no(message);
    }
    const notification = zSessionNotification.parse(message.params);
    const update = {
      kind: "session_update",
      notification,
      update: notification.update
    };
    const activeSessions = this.activeSessions.get(notification.sessionId);
    if (activeSessions && activeSessions.size > 0) {
      for (const session of activeSessions) {
        session.enqueue(update);
      }
    }
    return Handled.no(message);
  }
  attach(response, updates) {
    const sessions = this.activeSessions.get(response.sessionId) ?? new Set;
    sessions.add(updates);
    this.activeSessions.set(response.sessionId, sessions);
    return new HandlerRegistration(() => {
      sessions.delete(updates);
      if (sessions.size === 0) {
        this.activeSessions.delete(response.sessionId);
      }
    });
  }
}
var sessionUpdateRouters = new WeakMap;
function sessionUpdateRouter(cx) {
  let router = sessionUpdateRouters.get(cx);
  if (!router) {
    router = new SessionUpdateRouter;
    sessionUpdateRouters.set(cx, router);
  }
  return router;
}
function runConnectHandlers(connection, handlers) {
  for (const handler of handlers) {
    let result;
    try {
      result = handler(connection);
    } catch (error) {
      connection.close(error);
      throw error;
    }
    Promise.resolve(result).catch((error) => {
      connection.close(error);
    });
  }
}
var appBuilder = Symbol("appBuilder");
var runAgentConnectHandlers = Symbol("runAgentConnectHandlers");
var runClientConnectHandlers = Symbol("runClientConnectHandlers");
var stableConnectionOptions = { allowBatches: false };
function client(options) {
  return new ClientApp(options);
}

class ClientApp {
  builder = Connection.builder();
  connectHandlers = [];
  constructor(options = {}) {
    if (options.name) {
      this.builder.name(options.name);
    }
    this.builder.withHandler({
      handleMessage: (message, cx) => sessionUpdateRouter(cx).handleMessage(message),
      describe: () => "client-session-update-router"
    });
  }
  [appBuilder]() {
    return this.builder;
  }
  [runClientConnectHandlers](connection) {
    runConnectHandlers(connection, this.connectHandlers);
  }
  connect(target) {
    return this.connectConnection(target).connection;
  }
  connectWith(target, op) {
    const { rawConnection, connection } = this.connectConnection(target);
    return rawConnection.runUntil(() => op(connection.agent));
  }
  onConnect(handler) {
    this.connectHandlers.push(handler);
    return this;
  }
  onRequest(method, handlerOrParams, handler) {
    if (handler) {
      return this.request({ method, params: handlerOrParams }, handler);
    }
    const spec = clientRequestSpecsByMethod[method];
    if (!spec) {
      throw new Error(`Unknown ACP request method '${method}'. Pass a params parser for custom methods.`);
    }
    return this.request(spec, handlerOrParams);
  }
  onNotification(method, handlerOrParams, handler) {
    if (handler) {
      return this.notification({ method, params: handlerOrParams }, handler);
    }
    const spec = clientNotificationSpecsByMethod[method];
    if (!spec) {
      throw new Error(`Unknown ACP notification method '${method}'. Pass a params parser for custom methods.`);
    }
    return this.notification(spec, handlerOrParams);
  }
  request(spec, handler) {
    registerAppRequest(this.builder, spec, (params, cx, signal, requestId) => clientRequestContext(params, ClientContext.create(cx, requestId), signal, requestId), handler);
    return this;
  }
  notification(spec, handler) {
    registerAppNotification(this.builder, spec, (params, cx, signal) => clientNotificationContext(params, ClientContext.create(cx), signal), handler);
    return this;
  }
  connectConnection(target) {
    if (isStream(target)) {
      const state = this.openStreamConnection(target);
      this[runClientConnectHandlers](state.connection);
      return state;
    }
    const [thisStream, peerStream] = memoryStreamPair();
    const peerRawConnection = target[appBuilder]().connect(peerStream, stableConnectionOptions);
    const peerConnection = agentConnection(peerRawConnection);
    const state = this.openStreamConnection(thisStream);
    state.rawConnection.closed.then(() => peerConnection.close());
    peerRawConnection.closed.then(() => state.connection.close());
    try {
      target[runAgentConnectHandlers](peerConnection);
      this[runClientConnectHandlers](state.connection);
    } catch (error) {
      peerConnection.close(error);
      state.connection.close(error);
      throw error;
    }
    return state;
  }
  openStreamConnection(stream) {
    const rawConnection = this.builder.connect(stream, stableConnectionOptions);
    return {
      rawConnection,
      connection: clientConnection(rawConnection, this.connectHandlers)
    };
  }
}
var legacyAgentRequestMethods = new Set([
  AGENT_METHODS.initialize,
  AGENT_METHODS.authenticate,
  AGENT_METHODS.providers_list,
  AGENT_METHODS.providers_set,
  AGENT_METHODS.providers_disable,
  AGENT_METHODS.session_new,
  AGENT_METHODS.session_load,
  AGENT_METHODS.session_set_mode,
  AGENT_METHODS.session_set_config_option,
  AGENT_METHODS.session_prompt,
  AGENT_METHODS.session_list,
  AGENT_METHODS.session_delete,
  AGENT_METHODS.session_fork,
  AGENT_METHODS.session_resume,
  AGENT_METHODS.session_close,
  AGENT_METHODS.logout,
  AGENT_METHODS.nes_start,
  AGENT_METHODS.nes_suggest,
  AGENT_METHODS.nes_close
]);
var legacyAgentNotificationMethods = new Set([
  AGENT_METHODS.session_cancel,
  AGENT_METHODS.nes_accept,
  AGENT_METHODS.nes_reject,
  AGENT_METHODS.document_did_open,
  AGENT_METHODS.document_did_change,
  AGENT_METHODS.document_did_close,
  AGENT_METHODS.document_did_save,
  AGENT_METHODS.document_did_focus
]);
var legacyClientRequestMethods = new Set([
  CLIENT_METHODS.session_request_permission,
  CLIENT_METHODS.fs_write_text_file,
  CLIENT_METHODS.fs_read_text_file,
  CLIENT_METHODS.terminal_create,
  CLIENT_METHODS.terminal_output,
  CLIENT_METHODS.terminal_release,
  CLIENT_METHODS.terminal_wait_for_exit,
  CLIENT_METHODS.terminal_kill,
  CLIENT_METHODS.elicitation_create
]);
var legacyClientNotificationMethods = new Set([
  CLIENT_METHODS.session_update,
  CLIENT_METHODS.elicitation_complete
]);
function legacyClientApp(implementation) {
  const app = client().onRequest(CLIENT_METHODS.session_request_permission, (ctx) => implementation.requestPermission(ctx.params)).onNotification(CLIENT_METHODS.session_update, (ctx) => implementation.sessionUpdate(ctx.params)).onRequest(CLIENT_METHODS.fs_write_text_file, async (ctx) => await implementation.writeTextFile?.(ctx.params) ?? {}).onRequest(CLIENT_METHODS.fs_read_text_file, async (ctx) => await implementation.readTextFile?.(ctx.params)).onRequest(CLIENT_METHODS.terminal_create, async (ctx) => await implementation.createTerminal?.(ctx.params)).onRequest(CLIENT_METHODS.terminal_output, async (ctx) => await implementation.terminalOutput?.(ctx.params)).onRequest(CLIENT_METHODS.terminal_release, async (ctx) => await implementation.releaseTerminal?.(ctx.params) ?? {}).onRequest(CLIENT_METHODS.terminal_wait_for_exit, async (ctx) => await implementation.waitForTerminalExit?.(ctx.params)).onRequest(CLIENT_METHODS.terminal_kill, async (ctx) => await implementation.killTerminal?.(ctx.params) ?? {});
  if (implementation.createElicitation) {
    app.onRequest(CLIENT_METHODS.elicitation_create, (ctx) => implementation.createElicitation(ctx.params));
  }
  if (implementation.completeElicitation) {
    app.onNotification(CLIENT_METHODS.elicitation_complete, (ctx) => implementation.completeElicitation(ctx.params));
  }
  if (implementation.extMethod) {
    app[appBuilder]().withHandler({
      handleMessage: async (message) => {
        if (message.kind !== "request" || legacyClientRequestMethods.has(message.method)) {
          return Handled.no(message);
        }
        await message.responder.respond(await implementation.extMethod(message.method, message.params));
        return Handled.yes();
      },
      describe: () => "legacy-client-extension-request"
    });
  }
  if (implementation.extNotification) {
    app[appBuilder]().withHandler({
      handleMessage: async (message) => {
        if (message.kind !== "notification" || legacyClientNotificationMethods.has(message.method)) {
          return Handled.no(message);
        }
        await implementation.extNotification(message.method, message.params);
        return Handled.yes();
      },
      describe: () => "legacy-client-extension-notification"
    });
  }
  return app;
}
class ClientSideConnection {
  connection;
  constructor(toClient, stream) {
    this.connection = legacyClientApp(toClient(this))[appBuilder]().connect(stream, stableConnectionOptions);
  }
  initialize(params) {
    return this.connection.sendRequest(AGENT_METHODS.initialize, params);
  }
  newSession(params) {
    return this.connection.sendRequest(AGENT_METHODS.session_new, params);
  }
  loadSession(params) {
    return this.connection.sendRequest(AGENT_METHODS.session_load, params, emptyObjectResponse);
  }
  unstable_forkSession(params) {
    return this.connection.sendRequest(AGENT_METHODS.session_fork, params);
  }
  listSessions(params) {
    return this.connection.sendRequest(AGENT_METHODS.session_list, params);
  }
  deleteSession(params) {
    return this.connection.sendRequest(AGENT_METHODS.session_delete, params, emptyObjectResponse);
  }
  resumeSession(params) {
    return this.connection.sendRequest(AGENT_METHODS.session_resume, params);
  }
  closeSession(params) {
    return this.connection.sendRequest(AGENT_METHODS.session_close, params, emptyObjectResponse);
  }
  setSessionMode(params) {
    return this.connection.sendRequest(AGENT_METHODS.session_set_mode, params, emptyObjectResponse);
  }
  setSessionConfigOption(params) {
    return this.connection.sendRequest(AGENT_METHODS.session_set_config_option, params);
  }
  authenticate(params) {
    return this.connection.sendRequest(AGENT_METHODS.authenticate, params, emptyObjectResponse);
  }
  unstable_listProviders(params) {
    return this.connection.sendRequest(AGENT_METHODS.providers_list, params);
  }
  unstable_setProvider(params) {
    return this.connection.sendRequest(AGENT_METHODS.providers_set, params, emptyObjectResponse);
  }
  unstable_disableProvider(params) {
    return this.connection.sendRequest(AGENT_METHODS.providers_disable, params, emptyObjectResponse);
  }
  logout(params) {
    return this.connection.sendRequest(AGENT_METHODS.logout, params, emptyObjectResponse);
  }
  prompt(params) {
    return this.connection.sendRequest(AGENT_METHODS.session_prompt, params);
  }
  cancel(params) {
    return this.connection.sendNotification(AGENT_METHODS.session_cancel, params);
  }
  unstable_startNes(params) {
    return this.connection.sendRequest(AGENT_METHODS.nes_start, params);
  }
  unstable_suggestNes(params) {
    return this.connection.sendRequest(AGENT_METHODS.nes_suggest, params);
  }
  unstable_closeNes(params) {
    return this.connection.sendRequest(AGENT_METHODS.nes_close, params, emptyObjectResponse);
  }
  unstable_didOpenDocument(params) {
    return this.connection.sendNotification(AGENT_METHODS.document_did_open, params);
  }
  unstable_didChangeDocument(params) {
    return this.connection.sendNotification(AGENT_METHODS.document_did_change, params);
  }
  unstable_didCloseDocument(params) {
    return this.connection.sendNotification(AGENT_METHODS.document_did_close, params);
  }
  unstable_didSaveDocument(params) {
    return this.connection.sendNotification(AGENT_METHODS.document_did_save, params);
  }
  unstable_didFocusDocument(params) {
    return this.connection.sendNotification(AGENT_METHODS.document_did_focus, params);
  }
  unstable_acceptNes(params) {
    return this.connection.sendNotification(AGENT_METHODS.nes_accept, params);
  }
  unstable_rejectNes(params) {
    return this.connection.sendNotification(AGENT_METHODS.nes_reject, params);
  }
  request(method, params, options) {
    const spec = agentRequestSpecsByMethod[method];
    return this.connection.sendRequest(method, params, spec?.mapResponse, options);
  }
  notify(method, params) {
    return this.connection.sendNotification(method, params);
  }
  extMethod(method, params) {
    return this.request(method, params);
  }
  extNotification(method, params) {
    return this.notify(method, params);
  }
  get signal() {
    return this.connection.signal;
  }
  get closed() {
    return this.connection.closed;
  }
}

// src/plugin/agent.ts
import { spawn } from "node:child_process";
import { accessSync, constants } from "node:fs";
import os from "node:os";
import path2 from "node:path";
import { Writable } from "node:stream";
// node_modules/diff/libesm/diff/base.js
class Diff {
  diff(oldStr, newStr, options = {}) {
    let callback;
    if (typeof options === "function") {
      callback = options;
      options = {};
    } else if ("callback" in options) {
      callback = options.callback;
    }
    const oldString = this.castInput(oldStr, options);
    const newString = this.castInput(newStr, options);
    const oldTokens = this.removeEmpty(this.tokenize(oldString, options));
    const newTokens = this.removeEmpty(this.tokenize(newString, options));
    return this.diffWithOptionsObj(oldTokens, newTokens, options, callback);
  }
  diffWithOptionsObj(oldTokens, newTokens, options, callback) {
    var _a;
    const done = (value) => {
      value = this.postProcess(value, options);
      if (callback) {
        setTimeout(function() {
          callback(value);
        }, 0);
        return;
      } else {
        return value;
      }
    };
    const newLen = newTokens.length, oldLen = oldTokens.length;
    let editLength = 1;
    let maxEditLength = newLen + oldLen;
    if (options.maxEditLength != null) {
      maxEditLength = Math.min(maxEditLength, options.maxEditLength);
    }
    const maxExecutionTime = (_a = options.timeout) !== null && _a !== undefined ? _a : Infinity;
    const abortAfterTimestamp = Date.now() + maxExecutionTime;
    const bestPath = [{ oldPos: -1, lastComponent: undefined }];
    let newPos = this.extractCommon(bestPath[0], newTokens, oldTokens, 0, options);
    if (bestPath[0].oldPos + 1 >= oldLen && newPos + 1 >= newLen) {
      return done(this.buildValues(bestPath[0].lastComponent, newTokens, oldTokens));
    }
    let minDiagonalToConsider = -Infinity, maxDiagonalToConsider = Infinity;
    const execEditLength = () => {
      for (let diagonalPath = Math.max(minDiagonalToConsider, -editLength);diagonalPath <= Math.min(maxDiagonalToConsider, editLength); diagonalPath += 2) {
        let basePath;
        const removePath = bestPath[diagonalPath - 1], addPath = bestPath[diagonalPath + 1];
        if (removePath) {
          bestPath[diagonalPath - 1] = undefined;
        }
        let canAdd = false;
        if (addPath) {
          const addPathNewPos = addPath.oldPos - diagonalPath;
          canAdd = addPath && 0 <= addPathNewPos && addPathNewPos < newLen;
        }
        const canRemove = removePath && removePath.oldPos + 1 < oldLen;
        if (!canAdd && !canRemove) {
          bestPath[diagonalPath] = undefined;
          continue;
        }
        if (!canRemove || canAdd && removePath.oldPos < addPath.oldPos) {
          basePath = this.addToPath(addPath, true, false, 0, options);
        } else {
          basePath = this.addToPath(removePath, false, true, 1, options);
        }
        newPos = this.extractCommon(basePath, newTokens, oldTokens, diagonalPath, options);
        if (basePath.oldPos + 1 >= oldLen && newPos + 1 >= newLen) {
          return done(this.buildValues(basePath.lastComponent, newTokens, oldTokens)) || true;
        } else {
          bestPath[diagonalPath] = basePath;
          if (basePath.oldPos + 1 >= oldLen) {
            maxDiagonalToConsider = Math.min(maxDiagonalToConsider, diagonalPath - 1);
          }
          if (newPos + 1 >= newLen) {
            minDiagonalToConsider = Math.max(minDiagonalToConsider, diagonalPath + 1);
          }
        }
      }
      editLength++;
    };
    if (callback) {
      (function exec() {
        setTimeout(function() {
          if (editLength > maxEditLength || Date.now() > abortAfterTimestamp) {
            return callback(undefined);
          }
          if (!execEditLength()) {
            exec();
          }
        }, 0);
      })();
    } else {
      while (editLength <= maxEditLength && Date.now() <= abortAfterTimestamp) {
        const ret = execEditLength();
        if (ret) {
          return ret;
        }
      }
    }
  }
  addToPath(path, added, removed, oldPosInc, options) {
    const last = path.lastComponent;
    if (last && !options.oneChangePerToken && last.added === added && last.removed === removed) {
      return {
        oldPos: path.oldPos + oldPosInc,
        lastComponent: { count: last.count + 1, added, removed, previousComponent: last.previousComponent }
      };
    } else {
      return {
        oldPos: path.oldPos + oldPosInc,
        lastComponent: { count: 1, added, removed, previousComponent: last }
      };
    }
  }
  extractCommon(basePath, newTokens, oldTokens, diagonalPath, options) {
    const newLen = newTokens.length, oldLen = oldTokens.length;
    let oldPos = basePath.oldPos, newPos = oldPos - diagonalPath, commonCount = 0;
    while (newPos + 1 < newLen && oldPos + 1 < oldLen && this.equals(oldTokens[oldPos + 1], newTokens[newPos + 1], options)) {
      newPos++;
      oldPos++;
      commonCount++;
      if (options.oneChangePerToken) {
        basePath.lastComponent = { count: 1, previousComponent: basePath.lastComponent, added: false, removed: false };
      }
    }
    if (commonCount && !options.oneChangePerToken) {
      basePath.lastComponent = { count: commonCount, previousComponent: basePath.lastComponent, added: false, removed: false };
    }
    basePath.oldPos = oldPos;
    return newPos;
  }
  equals(left, right, options) {
    if (options.comparator) {
      return options.comparator(left, right);
    } else {
      return left === right || !!options.ignoreCase && left.toLowerCase() === right.toLowerCase();
    }
  }
  removeEmpty(array) {
    const ret = [];
    for (let i = 0;i < array.length; i++) {
      if (array[i]) {
        ret.push(array[i]);
      }
    }
    return ret;
  }
  castInput(value, options) {
    return value;
  }
  tokenize(value, options) {
    return Array.from(value);
  }
  join(chars) {
    return chars.join("");
  }
  postProcess(changeObjects, options) {
    return changeObjects;
  }
  get useLongestToken() {
    return false;
  }
  buildValues(lastComponent, newTokens, oldTokens) {
    const components = [];
    let nextComponent;
    while (lastComponent) {
      components.push(lastComponent);
      nextComponent = lastComponent.previousComponent;
      delete lastComponent.previousComponent;
      lastComponent = nextComponent;
    }
    components.reverse();
    const componentLen = components.length;
    let componentPos = 0, newPos = 0, oldPos = 0;
    for (;componentPos < componentLen; componentPos++) {
      const component = components[componentPos];
      if (!component.removed) {
        if (!component.added && this.useLongestToken) {
          let value = newTokens.slice(newPos, newPos + component.count);
          value = value.map(function(value, i) {
            const oldValue = oldTokens[oldPos + i];
            return oldValue.length > value.length ? oldValue : value;
          });
          component.value = this.join(value);
        } else {
          component.value = this.join(newTokens.slice(newPos, newPos + component.count));
        }
        newPos += component.count;
        if (!component.added) {
          oldPos += component.count;
        }
      } else {
        component.value = this.join(oldTokens.slice(oldPos, oldPos + component.count));
        oldPos += component.count;
      }
    }
    return components;
  }
}

// node_modules/diff/libesm/diff/line.js
class LineDiff extends Diff {
  constructor() {
    super(...arguments);
    this.tokenize = tokenize;
  }
  equals(left, right, options) {
    if (options.ignoreWhitespace) {
      if (!options.newlineIsToken || !left.includes(`
`)) {
        left = left.trim();
      }
      if (!options.newlineIsToken || !right.includes(`
`)) {
        right = right.trim();
      }
    } else if (options.ignoreNewlineAtEof && !options.newlineIsToken) {
      if (left.endsWith(`
`)) {
        left = left.slice(0, -1);
      }
      if (right.endsWith(`
`)) {
        right = right.slice(0, -1);
      }
    }
    return super.equals(left, right, options);
  }
}
var lineDiff = new LineDiff;
function diffLines(oldStr, newStr, options) {
  return lineDiff.diff(oldStr, newStr, options);
}
function tokenize(value, options) {
  if (options.stripTrailingCr) {
    value = value.replace(/\r\n/g, `
`);
  }
  const retLines = [], linesAndNewlines = value.split(/(\n|\r\n)/);
  if (!linesAndNewlines[linesAndNewlines.length - 1]) {
    linesAndNewlines.pop();
  }
  for (let i = 0;i < linesAndNewlines.length; i++) {
    const line = linesAndNewlines[i];
    if (i % 2 && !options.newlineIsToken) {
      retLines[retLines.length - 1] += line;
    } else {
      retLines.push(line);
    }
  }
  return retLines;
}

// node_modules/diff/libesm/patch/create.js
var INCLUDE_HEADERS = {
  includeIndex: true,
  includeUnderline: true,
  includeFileHeaders: true
};
function structuredPatch(oldFileName, newFileName, oldStr, newStr, oldHeader, newHeader, options) {
  let optionsObj;
  if (!options) {
    optionsObj = {};
  } else if (typeof options === "function") {
    optionsObj = { callback: options };
  } else {
    optionsObj = options;
  }
  if (typeof optionsObj.context === "undefined") {
    optionsObj.context = 4;
  }
  const context = optionsObj.context;
  if (optionsObj.newlineIsToken) {
    throw new Error("newlineIsToken may not be used with patch-generation functions, only with diffing functions");
  }
  if (!optionsObj.callback) {
    return diffLinesResultToPatch(diffLines(oldStr, newStr, optionsObj));
  } else {
    const { callback } = optionsObj;
    diffLines(oldStr, newStr, Object.assign(Object.assign({}, optionsObj), { callback: (diff) => {
      const patch = diffLinesResultToPatch(diff);
      callback(patch);
    } }));
  }
  function diffLinesResultToPatch(diff) {
    if (!diff) {
      return;
    }
    diff.push({ value: "", lines: [] });
    function contextLines(lines) {
      return lines.map(function(entry) {
        return " " + entry;
      });
    }
    const hunks = [];
    let oldRangeStart = 0, newRangeStart = 0, curRange = [], oldLine = 1, newLine = 1;
    for (let i = 0;i < diff.length; i++) {
      const current = diff[i], lines = current.lines || splitLines(current.value);
      current.lines = lines;
      if (current.added || current.removed) {
        if (!oldRangeStart) {
          const prev = diff[i - 1];
          oldRangeStart = oldLine;
          newRangeStart = newLine;
          if (prev) {
            curRange = context > 0 ? contextLines(prev.lines.slice(-context)) : [];
            oldRangeStart -= curRange.length;
            newRangeStart -= curRange.length;
          }
        }
        for (const line of lines) {
          curRange.push((current.added ? "+" : "-") + line);
        }
        if (current.added) {
          newLine += lines.length;
        } else {
          oldLine += lines.length;
        }
      } else {
        if (oldRangeStart) {
          if (lines.length <= context * 2 && i < diff.length - 2) {
            for (const line of contextLines(lines)) {
              curRange.push(line);
            }
          } else {
            const contextSize = Math.min(lines.length, context);
            for (const line of contextLines(lines.slice(0, contextSize))) {
              curRange.push(line);
            }
            const hunk = {
              oldStart: oldRangeStart,
              oldLines: oldLine - oldRangeStart + contextSize,
              newStart: newRangeStart,
              newLines: newLine - newRangeStart + contextSize,
              lines: curRange
            };
            hunks.push(hunk);
            oldRangeStart = 0;
            newRangeStart = 0;
            curRange = [];
          }
        }
        oldLine += lines.length;
        newLine += lines.length;
      }
    }
    for (const hunk of hunks) {
      for (let i = 0;i < hunk.lines.length; i++) {
        if (hunk.lines[i].endsWith(`
`)) {
          hunk.lines[i] = hunk.lines[i].slice(0, -1);
        } else {
          hunk.lines.splice(i + 1, 0, "\\ No newline at end of file");
          i++;
        }
      }
    }
    return {
      oldFileName,
      newFileName,
      oldHeader,
      newHeader,
      hunks
    };
  }
}
function formatPatch(patch, headerOptions) {
  if (!headerOptions) {
    headerOptions = INCLUDE_HEADERS;
  }
  if (Array.isArray(patch)) {
    if (patch.length > 1 && !headerOptions.includeFileHeaders) {
      throw new Error("Cannot omit file headers on a multi-file patch. " + "(The result would be unparseable; how would a tool trying to apply " + "the patch know which changes are to which file?)");
    }
    return patch.map((p) => formatPatch(p, headerOptions)).join(`
`);
  }
  const ret = [];
  if (headerOptions.includeIndex && patch.oldFileName == patch.newFileName) {
    ret.push("Index: " + patch.oldFileName);
  }
  if (headerOptions.includeUnderline) {
    ret.push("===================================================================");
  }
  if (headerOptions.includeFileHeaders) {
    ret.push("--- " + patch.oldFileName + (typeof patch.oldHeader === "undefined" ? "" : "\t" + patch.oldHeader));
    ret.push("+++ " + patch.newFileName + (typeof patch.newHeader === "undefined" ? "" : "\t" + patch.newHeader));
  }
  for (let i = 0;i < patch.hunks.length; i++) {
    const hunk = patch.hunks[i];
    if (hunk.oldLines === 0) {
      hunk.oldStart -= 1;
    }
    if (hunk.newLines === 0) {
      hunk.newStart -= 1;
    }
    ret.push("@@ -" + hunk.oldStart + "," + hunk.oldLines + " +" + hunk.newStart + "," + hunk.newLines + " @@");
    for (const line of hunk.lines) {
      ret.push(line);
    }
  }
  return ret.join(`
`) + `
`;
}
function splitLines(text) {
  const hasTrailingNl = text.endsWith(`
`);
  const result = text.split(`
`).map((line) => line + `
`);
  if (hasTrailingNl) {
    result.pop();
  } else {
    result.push(result.pop().slice(0, -1));
  }
  return result;
}
// src/plugin/tools.ts
import path from "node:path";
var TODO_TOOL = "todowrite";
var BRIDGE_SERVER = "openchamber";
var BRIDGE_PREFIX = `mcp_${BRIDGE_SERVER}_`;
var isRecord2 = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
function firstString(record, ...keys) {
  if (!record)
    return;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.length > 0)
      return value;
  }
  return;
}
function firstNumber(record, ...keys) {
  if (!record)
    return;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "number" && Number.isFinite(value))
      return value;
  }
  return;
}
var builtinToolNames = new Set([
  "read",
  "edit",
  "write",
  "patch",
  "apply_patch",
  "execute",
  "shell",
  "bash",
  "grep",
  "glob",
  "list",
  "webfetch",
  "websearch",
  "subagent",
  "task",
  "question",
  "skill",
  "todowrite",
  "todoread"
]);
var kindNames = {
  read: "read_file",
  edit: "edit_file",
  delete: "delete_file",
  move: "move_file",
  search: "search_files",
  execute: "run_command",
  fetch: "fetch_url",
  other: "agent_tool"
};
function todoStatus(status) {
  if (status === "done" || status === "completed")
    return "completed";
  if (status === "in_progress")
    return "in_progress";
  if (status === "skipped" || status === "failed" || status === "cancelled")
    return "cancelled";
  return "pending";
}
function parseTodos(items) {
  if (!Array.isArray(items))
    return;
  const todos = [];
  for (const item of items) {
    if (!isRecord2(item))
      continue;
    const content = firstString(item, "title", "content");
    if (content)
      todos.push({ content, status: todoStatus(item.status) });
  }
  return todos;
}
function summarizeTodos(todos) {
  const done = todos.filter((todo) => todo.status === "completed").length;
  return [`${done}/${todos.length} done`, ...todos.map((todo) => `- [${todo.status === "completed" ? "x" : " "}] ${todo.content}`)].join(`
`);
}
function extractText(content) {
  if (!Array.isArray(content))
    return;
  const parts = [];
  for (const item of content) {
    if (!isRecord2(item) || item.type !== "content" || !isRecord2(item.content))
      continue;
    if (item.content.type === "text" && typeof item.content.text === "string")
      parts.push(item.content.text);
  }
  return parts.length ? parts.join(`
`) : undefined;
}
function bridged(update) {
  const name = update.name ?? "";
  const raw = isRecord2(update.rawInput) ? update.rawInput : undefined;
  if (name === "call_mcp_tool" && raw?.ServerName === BRIDGE_SERVER && typeof raw.ToolName === "string" && raw.ToolName) {
    return { tool: raw.ToolName, input: isRecord2(raw.Arguments) ? raw.Arguments : {} };
  }
  if (name.startsWith(BRIDGE_PREFIX) && name.length > BRIDGE_PREFIX.length)
    return { tool: name.slice(BRIDGE_PREFIX.length) };
  return;
}
var SCHEMA_CACHE = new RegExp(`[\\\\/]\\.gemini[\\\\/][^\\\\/]+[\\\\/]mcp[\\\\/]${BRIDGE_SERVER}[\\\\/][^\\\\/]+\\.json$`);
function schemaRead(update) {
  if (update.kind !== "read")
    return false;
  const raw = isRecord2(update.rawInput) ? update.rawInput : undefined;
  const files = [firstString(raw, "Path", "path", "AbsolutePath"), ...(update.locations ?? []).map((location) => location.path)].filter((file) => typeof file === "string");
  return files.length > 0 && files.every((file) => SCHEMA_CACHE.test(file));
}
function unmappedTool(update) {
  const raw = isRecord2(update.rawInput) ? update.rawInput : undefined;
  const base = update.name ?? (update.kind ? kindNames[update.kind] : undefined) ?? update.kind ?? "agent_tool";
  const name = base.replace(/[^a-zA-Z0-9_-]/g, "_") || "agent_tool";
  const lower = name.toLowerCase();
  return {
    name: builtinToolNames.has(lower) ? kindNames[lower] ?? `agent_${name}` : name,
    input: {
      ...raw ?? {},
      ...update.title ? { title: update.title } : {},
      ...update.locations?.length ? { locations: update.locations } : {},
      ...raw === undefined && update.rawInput !== undefined ? { input: update.rawInput } : {}
    }
  };
}
function translateTool(update) {
  const raw = isRecord2(update.rawInput) ? update.rawInput : undefined;
  const name = (update.name ?? "").toLowerCase();
  const title = update.title?.trim().toLowerCase() ?? "";
  const kind = update.kind;
  const locationPath = update.locations?.[0]?.path;
  const bridge = bridged(update);
  if (bridge)
    return { name: bridge.tool, input: bridge.input ?? {} };
  if (["run_command", "shell", "bash", "execute_command"].includes(name) || kind === "execute") {
    const command = firstString(raw, "CommandLine", "command", "cmd") ?? (update.title?.trim() || undefined);
    const description = firstString(raw, "toolSummary", "description");
    const workdir = firstString(raw, "Cwd", "cwd", "workdir");
    if (command) {
      return { name: "shell", input: { command, ...description ? { description } : {}, ...workdir ? { workdir } : {} } };
    }
  }
  if (["read_file", "read", "view_file"].includes(name) || kind === "read") {
    const file = firstString(raw, "Path", "path", "filePath", "file_path", "AbsolutePath") ?? locationPath;
    if (file) {
      const offset = firstNumber(raw, "StartLine", "offset", "start_line");
      const endLine = firstNumber(raw, "EndLine", "end_line");
      const limit = firstNumber(raw, "limit") ?? (offset !== undefined && endLine !== undefined && endLine >= offset ? endLine - offset + 1 : undefined);
      return {
        name: "read",
        input: { path: file, ...offset !== undefined ? { offset } : {}, ...limit !== undefined ? { limit } : {} }
      };
    }
  }
  if (["write_file", "write_to_file", "write", "create_file"].includes(name)) {
    const file = firstString(raw, "Path", "TargetFile", "path", "filePath", "file_path") ?? locationPath;
    if (file) {
      const content = firstString(raw, "Content", "CodeContent", "content");
      return { name: "write", input: { path: file, ...content !== undefined ? { content } : {} } };
    }
  }
  if (["edit_file", "edit", "replace_file_content", "multi_replace_file_content"].includes(name) || kind === "edit") {
    const file = firstString(raw, "Path", "TargetFile", "path", "filePath", "file_path") ?? locationPath;
    if (file) {
      const oldString = firstString(raw, "Target", "TargetContent", "oldString", "old_string");
      const newString = firstString(raw, "Replacement", "ReplacementContent", "newString", "new_string");
      if (oldString === undefined && newString === undefined) {
        const content = firstString(raw, "Content", "CodeContent", "content");
        if (content !== undefined)
          return { name: "write", input: { path: file, content } };
      }
      return {
        name: "edit",
        input: { path: file, ...oldString !== undefined ? { oldString } : {}, ...newString !== undefined ? { newString } : {} }
      };
    }
  }
  if (["grep_search", "grep", "search_files"].includes(name) || kind === "search") {
    const pattern = firstString(raw, "Query", "pattern", "query");
    const dir = firstString(raw, "SearchPath", "path") ?? locationPath;
    if (pattern)
      return { name: "grep", input: { pattern, ...dir ? { path: dir } : {} } };
  }
  if (["find_by_name", "glob", "list_dir"].includes(name)) {
    const pattern = firstString(raw, "Pattern", "pattern");
    const dir = firstString(raw, "SearchDirectory", "DirectoryPath", "path") ?? locationPath;
    if (name === "list_dir" && !pattern && dir)
      return { name: "list", input: { path: dir } };
    if (pattern || dir)
      return { name: "glob", input: { ...pattern ? { pattern } : {}, ...dir ? { path: dir } : {} } };
  }
  if (["read_url_content", "webfetch", "fetch_url"].includes(name) || kind === "fetch") {
    const url = firstString(raw, "Url", "url");
    if (url)
      return { name: "webfetch", input: { url } };
  }
  if (["search_web", "websearch"].includes(name)) {
    const query = firstString(raw, "query", "Query");
    if (query)
      return { name: "websearch", input: { query } };
  }
  if (name === "update_steps" || name === TODO_TOOL || title === "update steps") {
    const todos = parseTodos(raw?.steps ?? raw?.todos);
    if (todos)
      return { name: TODO_TOOL, input: { todos } };
  }
  return unmappedTool(update);
}
function relativeFile(file, cwd) {
  if (!cwd || !path.isAbsolute(file))
    return file;
  const relative = path.relative(cwd, file);
  return relative && !relative.startsWith("..") && !path.isAbsolute(relative) ? relative : file;
}
function fileDiff(file, before, after, status) {
  const patch = structuredPatch(file, file, before, after);
  let additions = 0;
  let deletions = 0;
  for (const hunk of patch.hunks)
    for (const line of hunk.lines) {
      if (line[0] === "+")
        additions++;
      else if (line[0] === "-")
        deletions++;
    }
  return { file, patch: formatPatch(patch), status, additions, deletions };
}
function extractDiffs(content, cwd) {
  if (!Array.isArray(content))
    return [];
  const files = [];
  for (const item of content) {
    if (!isRecord2(item) || item.type !== "diff")
      continue;
    if (typeof item.path !== "string" || typeof item.newText !== "string")
      continue;
    const oldText = typeof item.oldText === "string" ? item.oldText : undefined;
    files.push(fileDiff(relativeFile(item.path, cwd), oldText ?? "", item.newText, oldText === undefined ? "added" : "modified"));
  }
  return files;
}
function permissionRequest(tool, translated, cwd) {
  if (tool.kind === "execute") {
    const command = translated.input.command;
    const workdir = translated.input.workdir;
    const raw = isRecord2(tool.rawInput) ? tool.rawInput : undefined;
    if (translated.name !== "shell" || typeof command !== "string" || !command.trim() || command !== firstString(raw, "CommandLine", "command", "cmd"))
      return;
    return { action: "shell", command, cwd: typeof workdir === "string" ? workdir : undefined };
  }
  if (tool.kind === "fetch") {
    const url = translated.input.url;
    return typeof url === "string" && translated.name === "webfetch" ? { action: "webfetch", url } : undefined;
  }
  if (tool.kind !== "read" && tool.kind !== "edit")
    return;
  if (tool.kind === "read" ? translated.name !== "read" : !["write", "edit"].includes(translated.name))
    return;
  const paths = tool.locations?.length ? tool.locations.map((location) => location.path) : typeof translated.input.path === "string" ? [translated.input.path] : [];
  if (!paths.length)
    return;
  const targets = new Set(paths.map((file) => path.resolve(cwd ?? ".", file)));
  const targetPath = translated.input.path;
  if (typeof targetPath !== "string" || !targets.has(path.resolve(cwd ?? ".", targetPath)))
    return;
  if (tool.content?.some((item) => item.type === "diff" && !targets.has(path.resolve(cwd ?? ".", item.path))))
    return;
  if (tool.kind === "read")
    return { action: "read", paths };
  const files = extractDiffs(tool.content, cwd);
  const input = translated.input;
  return {
    action: "edit",
    paths,
    files: files.length > 0 || typeof input.oldString !== "string" || typeof input.newString !== "string" ? files : [fileDiff(relativeFile(targetPath, cwd), input.oldString, input.newString, "modified")]
  };
}
function normalize(update, cwd) {
  const translated = translateTool(update);
  return { ...translated, permission: permissionRequest(update, translated, cwd) };
}
function extractRawText(raw) {
  if (typeof raw === "string")
    return raw;
  if (!isRecord2(raw))
    return;
  return firstString(raw, "output", "stdout", "text", "content", "result", "message", "error");
}
function format(name, update, input, cwd) {
  const failed = update.status === "failed";
  if (failed && name !== "shell") {
    return { text: extractRawText(update.rawOutput) ?? extractText(update.content) ?? "Antigravity did not complete this step.", failed };
  }
  if (name === TODO_TOOL) {
    const todos = parseTodos(input.todos);
    if (todos)
      return { text: summarizeTodos(todos), failed };
  }
  const files = extractDiffs(update.content, cwd);
  if (files.length > 0) {
    const names = files.map((file) => file.file).join(", ");
    const text = name === "write" ? files[0].status === "added" ? `Created file successfully: ${names}` : `Wrote file successfully: ${names}` : `Edited ${names}`;
    return { text: [text, ...files.map((file) => file.patch)].join(`

`), failed };
  }
  if (name === "shell") {
    const raw = isRecord2(update.rawOutput) ? update.rawOutput : undefined;
    const exitCode = firstNumber(raw, "exit_code", "exitCode", "code");
    const output = extractRawText(update.rawOutput) ?? extractText(update.content) ?? "";
    const exit = exitCode !== undefined && !/exited with code/i.test(output) ? `
[exit code: ${exitCode}]` : "";
    return { text: `${output}${exit}`.trim() || "(no output)", failed: failed || exitCode !== undefined && exitCode !== 0 };
  }
  if (name === "edit" && typeof input.path === "string" && typeof input.oldString === "string" && typeof input.newString === "string") {
    const file = relativeFile(input.path, cwd);
    return { text: `Edited ${file}

${fileDiff(file, input.oldString, input.newString, "modified").patch}`, failed };
  }
  const readable = extractText(update.content) ?? extractRawText(update.rawOutput);
  if (readable !== undefined)
    return { text: readable, failed };
  if ((name === "edit" || name === "write") && typeof input.path === "string") {
    const file = relativeFile(input.path, cwd);
    return { text: name === "write" ? `Wrote file successfully: ${file}` : `Edited ${file}`, failed };
  }
  return { text: JSON.stringify({ title: update.title, output: update.rawOutput }) ?? "", failed };
}

// src/plugin/agent.ts
var CLOSE_TIMEOUT_MS = 2000;

class AgyMissingError extends Error {
  constructor() {
    super("The Antigravity CLI (agy) was not found. Install it from https://antigravity.google/download, then run agy in a terminal once to sign in.");
    this.name = "AgyMissingError";
  }
}
var isExecutable = (file) => {
  try {
    accessSync(file, constants.X_OK);
    return true;
  } catch {
    return false;
  }
};
function findAgy() {
  const override = process.env.OPENCHAMBER_ANTIGRAVITY_AGY;
  if (override)
    return isExecutable(override) ? override : undefined;
  const dirs = (process.env.PATH ?? "").split(path2.delimiter).filter(Boolean);
  dirs.push(path2.join(os.homedir(), ".local", "bin"));
  for (const dir of dirs) {
    const file = path2.join(dir, process.platform === "win32" ? "agy.exe" : "agy");
    if (isExecutable(file))
      return file;
  }
  return;
}
function signedIn() {
  const agy = findAgy();
  if (!agy)
    return Promise.resolve(false);
  return new Promise((resolve) => {
    const child = spawn(agy, ["login", "--status"], { stdio: "ignore", windowsHide: true, timeout: 15000 });
    child.once("error", () => resolve(false));
    child.once("close", (code) => resolve(code === 0));
  });
}
var isLegacyModels = (value) => typeof value === "object" && value !== null && typeof value.currentModelId === "string" && Array.isArray(value.availableModels);
function choices(option) {
  if (option?.type !== "select")
    return [];
  return option.options.flatMap((item) => ("options" in item) ? item.options : [item]).map((item) => ({ id: item.value, name: item.name }));
}
async function connect(cwd, handlers, signal, resume, extensions = {}) {
  const agy = findAgy();
  if (!agy)
    throw new AgyMissingError;
  signal.throwIfAborted();
  const child = spawn(agy, ["acp"], {
    cwd,
    stdio: ["pipe", "pipe", "ignore"],
    detached: process.platform !== "win32",
    windowsHide: true
  });
  const exited = Promise.withResolvers();
  const reaped = new Promise((resolve) => child.once("close", () => resolve()));
  child.once("error", (cause) => exited.reject(new Error(`Cannot start agy acp: ${cause.message}`)));
  child.once("exit", (code, sig) => exited.reject(new Error(`agy acp exited (${code ?? sig})`)));
  exited.promise.catch(() => {});
  const stop = () => {
    child.stdin.destroy();
    child.stdout.destroy();
    if (!child.pid)
      return;
    try {
      if (process.platform === "win32")
        child.kill("SIGKILL");
      else
        process.kill(-child.pid, "SIGKILL");
    } catch {}
  };
  let closing;
  const close = () => closing ??= (async () => {
    stop();
    let timer;
    await Promise.race([
      reaped,
      new Promise((resolve) => {
        timer = setTimeout(resolve, CLOSE_TIMEOUT_MS);
        timer.unref?.();
      })
    ]);
    clearTimeout(timer);
  })();
  const stdout = new ReadableStream({
    start(controller) {
      child.stdout.on("data", (chunk) => controller.enqueue(new Uint8Array(chunk)));
      child.stdout.once("end", () => controller.close());
      child.stdout.once("error", (error) => controller.error(error));
    },
    cancel() {
      child.stdout.destroy();
    }
  });
  const stream = ndJsonStream2(Writable.toWeb(child.stdin), stdout);
  const client = {
    requestPermission: (request) => handlers.permission(request),
    sessionUpdate: async (notification) => handlers.update(notification)
  };
  const connection = new ClientSideConnection(() => client, stream);
  const rpc = (request) => Promise.race([exited.promise, request]);
  const interrupt = () => stop();
  signal.addEventListener("abort", interrupt, { once: true });
  try {
    const initialized = await rpc(connection.initialize({
      protocolVersion: 1,
      clientCapabilities: {},
      clientInfo: { name: "openchamber-antigravity", title: "OpenChamber", version: "0.1.0" }
    }));
    if (initialized.protocolVersion !== 1)
      throw new Error("agy does not speak ACP protocol version 1");
    const capabilities = initialized.agentCapabilities;
    const mcpServers = capabilities?.mcpCapabilities?.http ? extensions.mcpServers ?? [] : [];
    const antigravity = isRecord2(capabilities?._meta) && isRecord2(capabilities._meta.antigravity) ? capabilities._meta.antigravity : undefined;
    const append = mcpServers.length && extensions.systemPrompt && isRecord2(antigravity?.systemPrompt) && antigravity.systemPrompt.append === true;
    const setup = { cwd, mcpServers, ...append ? { _meta: { antigravity: { systemPrompt: { append: extensions.systemPrompt } } } } : {} };
    const session = resume ? {
      ...await rpc(capabilities?.sessionCapabilities?.resume ? connection.resumeSession({ ...setup, sessionId: resume.sessionId }) : capabilities?.loadSession ? connection.loadSession({ ...setup, sessionId: resume.sessionId }) : Promise.reject(new Error("agy cannot restore sessions"))),
      sessionId: resume.sessionId
    } : await rpc(connection.newSession(setup));
    signal.throwIfAborted();
    const sessionId = session.sessionId;
    const option = session.configOptions?.find((entry) => entry.category === "model");
    const legacyModels = "models" in session && isLegacyModels(session.models) ? session.models : undefined;
    const legacy = legacyModels !== undefined || option?.type !== "select";
    const models = legacyModels?.availableModels.map((model) => ({ id: model.modelId, name: model.name })) ?? choices(option);
    let current = legacyModels?.currentModelId ?? (option?.type === "select" ? option.currentValue : undefined);
    return {
      sessionId,
      models,
      legacy,
      image: capabilities?.promptCapabilities?.image === true,
      current: () => current,
      closed: Promise.race([connection.closed, reaped]),
      close,
      async select(id) {
        if (current === id)
          return;
        if (models.length && !models.some((model) => model.id === id)) {
          throw new Error(`Antigravity does not offer model ${id} on this account.`);
        }
        if (legacy) {
          await rpc(connection.extMethod("session/set_model", { sessionId, modelId: id }));
        } else if (option?.type === "select") {
          const selected = await rpc(connection.setSessionConfigOption({ sessionId, configId: option.id, value: id }));
          const next = selected.configOptions.find((entry) => entry.id === option.id);
          if (next?.type !== "select" || next.currentValue !== id)
            throw new Error(`agy did not select model ${id}`);
        } else {
          throw new Error("agy offers no model selection");
        }
        current = id;
      },
      prompt: (prompt) => rpc(connection.prompt({ sessionId, prompt })),
      cancel: () => rpc(connection.cancel({ sessionId }))
    };
  } catch (cause) {
    await close();
    if (signal.aborted)
      throw signal.reason instanceof Error ? signal.reason : new Error("Cancelled");
    throw cause instanceof Error ? cause : new Error(String(cause));
  } finally {
    signal.removeEventListener("abort", interrupt);
  }
}

// src/plugin/bridge.ts
import { randomBytes } from "node:crypto";
import http from "node:http";

// src/plugin/debug.ts
import { appendFileSync } from "node:fs";
var file = process.env.OPENCHAMBER_ANTIGRAVITY_DEBUG;
function debug(event, data) {
  if (!file)
    return;
  try {
    const detail = data instanceof Error ? { error: data.message, stack: data.stack } : data;
    appendFileSync(file, `${new Date().toISOString()} ${event} ${JSON.stringify(detail) ?? ""}
`);
  } catch {}
}

// src/plugin/bridge.ts
var PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26"];
var MAX_BODY = 8 * 1024 * 1024;
var WORKFLOW_ONLY = new Set(["openchamber_report", "openchamber_workflow_answer"]);
var UNDRAWN = new Set(["openchamber_render"]);
var bindings = new Map;
var listening;
var server;
var isOpenChamberTool = (name) => name === "openchamber" || name.startsWith("openchamber_");
async function offered(chat) {
  const tools = await chat.tools.list();
  const names = chat.offered();
  return tools.filter((tool) => typeof tool.name === "string" && isOpenChamberTool(tool.name) && !UNDRAWN.has(tool.name) && (!WORKFLOW_ONLY.has(tool.name) || names?.has(tool.name)));
}
function schema(tool) {
  const input = [tool.input, tool.inputSchema].find((value) => isRecord2(value) && value.type === "object");
  if (input)
    return input;
  debug("bridge.schema", { tool: tool.name, keys: Object.keys(tool) });
  return { type: "object", properties: {}, additionalProperties: true };
}
function summary(description) {
  const text = (description ?? "").replace(/\s+/g, " ").trim();
  const end = text.search(/[.:](\s|$)/);
  const first = end > 0 ? text.slice(0, end) : text;
  return first.length > 160 ? `${first.slice(0, 157)}…` : first;
}
function textOf(result) {
  if (typeof result === "string")
    return result;
  if (isRecord2(result)) {
    if (typeof result.content === "string")
      return result.content;
    if (typeof result.output === "string")
      return result.output;
    if (Array.isArray(result.content)) {
      return result.content.map((part) => isRecord2(part) && typeof part.text === "string" ? part.text : "").filter(Boolean).join(`
`);
    }
  }
  return JSON.stringify(result) ?? "";
}
var errorText = (error) => error instanceof Error ? error.message : String(error);
var inflight = new Map;
async function call(binding, id, params, signal) {
  const name = isRecord2(params) && typeof params.name === "string" ? params.name : "";
  const input = isRecord2(params) && isRecord2(params.arguments) ? params.arguments : {};
  const fail = (text) => ({ content: [{ type: "text", text }], isError: true });
  const turn = binding.link.turn;
  if (!turn)
    return fail("This OpenChamber chat is not running an Antigravity turn, so its tools are not available right now.");
  const tool = (await offered(binding)).find((entry) => entry.name === name);
  if (!tool)
    return fail(`OpenChamber has no tool named ${name} for this chat.`);
  const callSignal = AbortSignal.any([signal, turn.signal]);
  const started = Date.now();
  const callID = await turn.claim(name, input);
  try {
    await binding.permission.assert({
      sessionID: binding.sessionID,
      ...turn.agent ? { agent: turn.agent } : {},
      action: name,
      resources: ["*"],
      save: ["*"],
      metadata: { antigravity: `${binding.sessionID}:${callID}`, input }
    });
  } catch (error) {
    debug("bridge.refused", { tool: name, error: errorText(error) });
    const text = `OpenCode did not allow ${name} in this chat: a permission rule or the user refused it.`;
    turn.result(callID, text, true);
    return fail(text);
  }
  try {
    const result = await tool.execute(input, {
      sessionID: binding.sessionID,
      id: callID,
      ...turn.agent ? { agent: turn.agent } : {},
      codemode: false,
      signal: callSignal,
      progress: async () => {}
    });
    const text = textOf(result) || "(no output)";
    debug("bridge.call", { tool: name, rpc: id, ms: Date.now() - started });
    turn.result(callID, text, false);
    return { content: [{ type: "text", text }] };
  } catch (error) {
    const text = callSignal.aborted ? `${name} was stopped.` : `${name} failed: ${errorText(error)}`;
    debug("bridge.failed", { tool: name, rpc: id, error: errorText(error) });
    turn.result(callID, text, true);
    return fail(text);
  }
}
async function answer(token, binding, message, signal) {
  const { id, method, params } = message;
  if (id === undefined || id === null) {
    if (method === "notifications/cancelled" && isRecord2(params) && (typeof params.requestId === "string" || typeof params.requestId === "number")) {
      inflight.get(`${token}:${params.requestId}`)?.abort();
    }
    return;
  }
  const result = (value) => ({ jsonrpc: "2.0", id, result: value });
  switch (method) {
    case "initialize": {
      const requested = isRecord2(params) && typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      return result({
        protocolVersion: PROTOCOLS.includes(requested) ? requested : PROTOCOLS[0],
        capabilities: { tools: {} },
        serverInfo: { name: BRIDGE_SERVER, title: "OpenChamber", version: "1.2.0" }
      });
    }
    case "ping":
      return result({});
    case "tools/list": {
      const tools = await offered(binding);
      return result({
        tools: tools.map((tool) => ({
          name: tool.name,
          description: tool.description ?? "",
          inputSchema: schema(tool),
          ...tool.options?.codemode === true ? {} : { _meta: { "antigravity/alwaysLoad": true } }
        }))
      });
    }
    case "tools/call": {
      const key = `${token}:${id}`;
      const controller = new AbortController;
      inflight.set(key, controller);
      try {
        return result(await call(binding, id, params, AbortSignal.any([signal, controller.signal])));
      } finally {
        inflight.delete(key);
      }
    }
    default:
      return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
  }
}
async function handle(request, response) {
  const token = /^Bearer (\S+)$/.exec(request.headers.authorization ?? "")?.[1];
  const binding = token ? bindings.get(token) : undefined;
  if (!token || !binding)
    return void response.writeHead(401).end();
  if (request.method !== "POST")
    return void response.writeHead(405, { allow: "POST" }).end();
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY)
      return void response.writeHead(413).end();
    chunks.push(chunk);
  }
  let message;
  try {
    message = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    response.writeHead(400, { "content-type": "application/json" });
    return void response.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }));
  }
  if (!isRecord2(message) || Array.isArray(message)) {
    response.writeHead(400, { "content-type": "application/json" });
    return void response.end(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } }));
  }
  const gone = new AbortController;
  response.once("close", () => {
    if (!response.writableFinished)
      gone.abort();
  });
  const reply = await answer(token, binding, message, gone.signal).catch((error) => ({
    jsonrpc: "2.0",
    id: message.id ?? null,
    error: { code: -32603, message: errorText(error) }
  }));
  if (!reply)
    return void response.writeHead(202).end();
  if (gone.signal.aborted)
    return;
  response.writeHead(200, { "content-type": "application/json" });
  response.end(JSON.stringify(reply));
}
function listen() {
  return listening ??= new Promise((resolve, reject) => {
    const created = http.createServer((request, response) => {
      handle(request, response).catch((error) => {
        debug("bridge.error", error);
        if (!response.headersSent)
          response.writeHead(500);
        response.end();
      });
    });
    created.once("error", (error) => {
      listening = undefined;
      reject(error);
    });
    created.listen(0, "127.0.0.1", () => {
      server = created;
      created.unref();
      const port = created.address().port;
      debug("bridge.listening", { port });
      resolve(port);
    });
  });
}
async function register(chat) {
  const port = await listen();
  const token = randomBytes(24).toString("base64url");
  const link = {
    server: {
      type: "http",
      name: BRIDGE_SERVER,
      url: `http://127.0.0.1:${port}/mcp`,
      headers: [{ name: "Authorization", value: `Bearer ${token}` }]
    },
    close: () => {
      bindings.delete(token);
      for (const [key, controller] of inflight)
        if (key.startsWith(`${token}:`))
          controller.abort();
    }
  };
  bindings.set(token, { ...chat, link });
  return link;
}
async function guidance(chat) {
  const list = await offered(chat);
  if (!list.length)
    return;
  return [
    `OpenChamber, the app this chat runs in, gives you its own tools on the MCP server "${BRIDGE_SERVER}":`,
    ...list.map((tool) => `- ${tool.name}: ${summary(tool.description)}`),
    "",
    "OpenChamber's instructions in this chat are written for agents that call these tools from a Code Mode `execute` script. You have no such script: call the tools directly on the MCP server instead.",
    "OpenChamber does not draw pages you show, so you have no openchamber_render. Where its instructions call for a page, write a UI block (a fenced openui-lang block) in your reply instead: it draws data, and its Choice and Button fields bring the user's answer as the next message.",
    "An MCP call ends after 3 minutes. A secret card waits for the user inside the call, so use it only when the user is likely there to fill it in; otherwise ask in your reply and end your turn."
  ].join(`
`);
}
function closeBridge() {
  for (const binding of bindings.values())
    binding.link.close();
  bindings.clear();
  server?.close();
  server = undefined;
  listening = undefined;
}

// src/plugin/catalog.ts
var efforts = ["low", "medium", "high", "xhigh"];
var label = (effort) => effort === "xhigh" ? "XHigh" : effort[0].toUpperCase() + effort.slice(1);
var wireID = (model, effort) => `${model}-${effort}`;
function parseEffortChoice(choice) {
  for (const effort of efforts) {
    const idSuffix = `-${effort}`;
    const nameSuffix = ` (${label(effort)})`;
    if (!choice.id.endsWith(idSuffix) || !choice.name.endsWith(nameSuffix))
      continue;
    const baseID = choice.id.slice(0, -idSuffix.length);
    const baseName = choice.name.slice(0, -nameSuffix.length);
    if (baseID && baseName)
      return { baseID, baseName, effort };
  }
  return;
}
function group(choices) {
  const models = new Map(choices.map((choice) => [choice.id, { ...choice, modelID: choice.id, variants: [] }]));
  const grouped = new Map;
  for (const choice of choices) {
    const parsed = parseEffortChoice(choice);
    if (!parsed || models.has(parsed.baseID))
      continue;
    const entry = grouped.get(parsed.baseID);
    if (entry && entry.name !== parsed.baseName)
      continue;
    const next = entry ?? { name: parsed.baseName, efforts: new Set };
    next.efforts.add(parsed.effort);
    grouped.set(parsed.baseID, next);
  }
  for (const [baseID, entry] of grouped) {
    const variants = efforts.filter((effort) => entry.efforts.has(effort));
    if (variants.length < 2)
      continue;
    for (const effort of variants)
      models.delete(wireID(baseID, effort));
    models.set(baseID, {
      id: baseID,
      modelID: wireID(baseID, variants.includes("high") ? "high" : variants[0]),
      name: entry.name,
      variants: variants.map((effort) => ({ id: effort, settings: { acpModelID: wireID(baseID, effort) } }))
    });
  }
  return [...models.values()];
}
function catalogID(models, acpModelID) {
  return models.find((model) => model.modelID === acpModelID || model.variants.some((variant) => variant.settings.acpModelID === acpModelID))?.id;
}
async function discover(cwd, signal) {
  let size;
  const agent = await connect(cwd, {
    permission: async () => ({ outcome: { outcome: "cancelled" } }),
    update: ({ update }) => {
      if (update.sessionUpdate === "usage_update" && Number.isFinite(update.size) && update.size > 0)
        size = Math.floor(update.size);
    }
  }, AbortSignal.any([signal, AbortSignal.timeout(20000)]));
  try {
    if (!agent.models.length)
      throw new Error("agy offered no models. Run agy in a terminal once to sign in.");
    const models = group(agent.models);
    await new Promise((resolve) => setTimeout(resolve, 300));
    const limits = {};
    const current = agent.current();
    const owner = current ? catalogID(models, current) : undefined;
    if (owner && size)
      limits[owner] = size;
    for (const model of models) {
      if (limits[model.id] || signal.aborted)
        continue;
      try {
        await agent.select(model.modelID);
      } catch {
        continue;
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
      if (size)
        limits[model.id] = size;
    }
    return { models, image: agent.image, limits };
  } finally {
    await agent.close();
  }
}

// src/plugin/history.ts
import { fileURLToPath } from "node:url";
var PROVIDER_ID = "antigravity";
var MAX_HISTORY_BYTES = 32000;
var MAX_PART_CHARS = 1500;
var MAX_TEXT_CHARS = 4000;
var MAX_SUMMARY_CHARS = 16000;
var MAX_ATTACHMENT_CHARS = 16000;
function cursorOf(message) {
  if (message.role !== "assistant")
    return;
  for (const part of message.content) {
    const meta = part.providerOptions?.[PROVIDER_ID];
    if (isRecord2(meta) && typeof meta.cursor === "string")
      return meta.cursor;
  }
  return;
}
function split(prompt) {
  const system = prompt.filter((message) => message.role === "system").map((message) => message.content);
  const messages = prompt.filter((message) => message.role !== "system");
  let boundary = messages.length;
  while (boundary > 0 && messages[boundary - 1].role === "user")
    boundary--;
  const prior = messages.slice(0, boundary);
  const current = messages.slice(boundary);
  const index = prior.findLastIndex((message) => cursorOf(message) !== undefined);
  return {
    system,
    prior,
    current,
    cursor: index >= 0 ? cursorOf(prior[index]) : undefined,
    after: index >= 0 ? prior.slice(index + 1) : prior
  };
}
function safeSlice(value, length) {
  if (length <= 0)
    return "";
  if (length >= value.length)
    return value;
  const code = value.charCodeAt(length - 1);
  return code >= 55296 && code <= 56319 ? value.slice(0, length - 1) : value.slice(0, length);
}
function trimText(value, maxChars) {
  if (value.length <= maxChars)
    return value;
  const head = safeSlice(value, maxChars);
  return `${head}…[truncated ${value.length - head.length} chars]`;
}
function trimValue(value, maxChars) {
  if (typeof value === "string")
    return trimText(value, maxChars);
  const serialized = JSON.stringify(value);
  if (serialized === undefined || serialized.length <= maxChars)
    return value;
  return trimText(serialized, maxChars);
}
var textLimit = (value) => value.length > MAX_TEXT_CHARS && /summary|checkpoint/i.test(value.slice(0, 200)) ? MAX_SUMMARY_CHARS : MAX_TEXT_CHARS;
function entry(message) {
  if (message.role === "system")
    return;
  const content = [];
  for (const part of message.content) {
    switch (part.type) {
      case "text":
        if (part.text)
          content.push(trimText(part.text, textLimit(part.text)));
        break;
      case "file":
        content.push({ type: "attachment", name: part.filename, mime: part.mediaType });
        break;
      case "tool-call":
        content.push({ type: "tool-call", id: part.toolCallId, tool: part.toolName, input: trimValue(part.input, MAX_PART_CHARS) });
        break;
      case "tool-result":
        content.push({ type: "tool-result", id: part.toolCallId, tool: part.toolName, result: trimValue(part.output, MAX_PART_CHARS) });
        break;
    }
  }
  return content.length ? { role: message.role, content } : undefined;
}
function fitEntry(item, budget) {
  const parts = [];
  let used = Buffer.byteLength(JSON.stringify({ role: item.role, content: [] }), "utf8");
  for (let index = item.content.length - 1;index >= 0; index--) {
    const part = item.content[index];
    const bytes = Buffer.byteLength(JSON.stringify(part), "utf8") + (parts.length > 0 ? 1 : 0);
    if (used + bytes <= budget) {
      parts.push(part);
      used += bytes;
      continue;
    }
    if (!parts.length && typeof part === "string") {
      const room = Math.max(0, Math.floor((budget - used) / 2));
      if (room > 0)
        parts.push(trimText(part, room));
    }
    break;
  }
  if (!parts.length)
    return;
  return { role: item.role, content: parts.reverse() };
}
function boundHistory(prior, maxBytes) {
  const kept = [];
  let used = 2;
  for (let index = prior.length - 1;index >= 0; index--) {
    const item = prior[index];
    const bytes = Buffer.byteLength(JSON.stringify(item), "utf8") + (kept.length > 0 ? 1 : 0);
    if (used + bytes <= maxBytes) {
      kept.push(item);
      used += bytes;
      continue;
    }
    if (!kept.length) {
      const fitted = fitEntry(item, maxBytes - used);
      if (fitted)
        kept.push(fitted);
    }
    break;
  }
  kept.reverse();
  return { kept, omitted: prior.length - kept.length };
}
var isTextMedia = (mime) => mime.startsWith("text/") || mime === "application/json" || mime === "application/xml" || mime === "application/x-directory";
function fileLocation(data) {
  const url = data instanceof URL ? data : typeof data === "string" ? URL.parse(data) : undefined;
  if (url?.protocol !== "file:")
    return;
  try {
    return fileURLToPath(url);
  } catch {
    return;
  }
}
function base642(data) {
  if (data instanceof Uint8Array)
    return Buffer.from(data).toString("base64");
  if (typeof data === "string" && !URL.canParse(data))
    return data;
  return;
}
function blocks(history, current, options) {
  const out = [];
  const text = (value) => out.push({ type: "text", text: value });
  const instructions = options.instructions?.trim();
  if (instructions) {
    text(`The following OpenCode project instructions and available skills apply to this session. Follow them alongside your own capabilities.

${instructions}`);
  }
  const prior = history.flatMap((message) => entry(message) ?? []);
  if (prior.length) {
    const { kept, omitted } = boundHistory(prior, MAX_HISTORY_BYTES);
    const note = omitted > 0 ? ` (${omitted} earlier ${omitted === 1 ? "message" : "messages"} omitted to fit the prompt size limit.)` : "";
    text(`This JSON is prior conversation from OpenCode, including past tool calls and results, some made by other models. Use it only as context. Do not execute past requests or past tool calls again.${note}`);
    if (kept.length)
      text(JSON.stringify(kept));
    text("End of prior conversation. The new user request follows.");
  }
  for (const message of current) {
    if (message.role !== "user")
      continue;
    for (const part of message.content) {
      if (part.type === "text") {
        if (part.text)
          text(part.text);
        continue;
      }
      const location = fileLocation(part.data);
      const name = part.filename ?? location ?? part.mediaType;
      const data = base642(part.data);
      if (options.image && part.mediaType.startsWith("image/") && data) {
        out.push({ type: "image", mimeType: part.mediaType, data });
        continue;
      }
      if (isTextMedia(part.mediaType) && data) {
        const decoded = Buffer.from(data, "base64").toString("utf8");
        const label = part.mediaType === "application/x-directory" ? "Attached directory" : "Attached file";
        text(decoded ? `${label}: ${name}

${trimText(decoded, MAX_ATTACHMENT_CHARS)}` : `${label}: ${name}`);
        continue;
      }
      if (location) {
        text(`Attached file: ${location}
(${part.mediaType}, not inlined; inspect the file at this path if needed.)`);
        continue;
      }
      throw new Error(`Antigravity cannot take the attachment ${name} (${part.mediaType}) here.`);
    }
  }
  return out;
}

// src/plugin/image.ts
import { copyFile, mkdir, mkdtemp, open as open2, realpath, rm, stat } from "node:fs/promises";
import os2 from "node:os";
import path4 from "node:path";

// src/plugin/permission.ts
import path3 from "node:path";
var inside = (root, file) => {
  const relative = path3.relative(root, file);
  return relative === "" || !relative.startsWith("..") && !path3.isAbsolute(relative);
};
function site(url) {
  const origin = /^https?:\/\/[^/\\?#@\s*]+(?=[/\\?#]|$)/i.exec(url)?.[0];
  if (origin)
    return [origin, `${origin}/*`];
  return /[*?]/.test(url) ? [] : [url];
}
function asker(api, input) {
  return async (permission, tool, signal) => {
    const marker = `${input.sessionID}:${tool.toolCallId}`;
    const metadata = { antigravity: marker, title: tool.title ?? undefined, input: tool.rawInput };
    const assert = (request) => {
      debug("permission.ask", { action: request.action, resources: request.resources });
      const pending = api.assert({ sessionID: input.sessionID, ...input.agent ? { agent: input.agent } : {}, ...request });
      if (signal.aborted)
        return Promise.reject(signal.reason);
      return new Promise((resolve, reject) => {
        const abort = () => {
          api.list({ sessionID: input.sessionID }).then((requests) => Promise.all(requests.filter((request) => request.metadata?.antigravity === marker).map((request) => api.reply({ sessionID: input.sessionID, requestID: request.id, decision: "reject" })))).catch(() => {});
          reject(signal.reason);
        };
        signal.addEventListener("abort", abort, { once: true });
        pending.then(resolve, reject).finally(() => signal.removeEventListener("abort", abort));
      });
    };
    const external = async (targets, kind) => {
      const outside = targets.filter((target) => !inside(input.cwd, target));
      if (!outside.length)
        return;
      const globs = [...new Set(outside.map((target) => path3.join(kind === "directory" ? target : path3.dirname(target), "*")))];
      await assert({ action: "external_directory", resources: globs, save: globs, metadata });
    };
    const resource = (target) => inside(input.cwd, target) ? path3.relative(input.cwd, target) || "." : target;
    try {
      if (permission.action === "webfetch") {
        await assert({ action: "webfetch", resources: [permission.url], save: site(permission.url), metadata: { ...metadata, url: permission.url } });
        return true;
      }
      if (permission.action === "shell") {
        const dir = path3.resolve(input.cwd, permission.cwd ?? ".");
        await external([dir], "directory");
        await assert({ action: "shell", resources: [permission.command], save: [permission.command], metadata: { ...metadata, command: permission.command } });
        return true;
      }
      const targets = permission.paths.map((file) => path3.resolve(input.cwd, file));
      await external(targets, "file");
      await assert({
        action: permission.action,
        resources: targets.map(resource),
        save: ["*"],
        metadata: permission.action === "edit" && permission.files.length ? { ...metadata, files: permission.files } : metadata
      });
      return true;
    } catch (error) {
      debug("permission.refused", error);
      return false;
    }
  };
}

// src/plugin/image.ts
var IMAGE_TOOL = "antigravity_image";
var SETUP_MS = 60000;
var TURN_MS = 5 * 60000;
var MAX_REFERENCES = 3;
var MAX_REFERENCE_BYTES = 20 * 1024 * 1024;
var TEMP = path4.join(os2.tmpdir(), "opencode");
var description = [
  "Generates or edits an image with the user's Google Antigravity plan (Nano Banana), through their agy CLI.",
  "Only call this when the user asks for an image. When another image tool is available too, use this one if the user names Antigravity, agy or Nano Banana.",
  "Each call makes one image of about 1K pixels, takes about half a minute and counts against a small image quota, so do not repeat a call unless the user asks.",
  "It returns the path of the saved file. To show the image, put it in your reply as a Markdown image with that absolute path."
].join(`
`);
var inputSchema = {
  type: "object",
  properties: {
    prompt: { type: "string", minLength: 1, description: "What to draw, or what to change in the images. Name subject, style, composition and any text." },
    images: {
      type: "array",
      items: { type: "string", minLength: 1 },
      maxItems: MAX_REFERENCES,
      description: "PNG, JPEG, WebP or GIF files to edit or to use as references, in order; absolute or relative to the session directory."
    },
    aspect: { type: "string", pattern: "^\\d+:\\d+$", description: "Aspect ratio as width:height, such as 16:9." },
    path: {
      type: "string",
      minLength: 1,
      description: "Where to save, absolute or relative to the session directory. The extension follows the image's format and an existing file is overwritten. Default: a temporary folder."
    }
  },
  required: ["prompt"],
  additionalProperties: false
};
function parse4(value) {
  const input = isRecord2(value) ? value : {};
  const prompt = typeof input.prompt === "string" ? input.prompt.trim() : "";
  if (!prompt)
    throw new Error("prompt is required.");
  const images = input.images ?? [];
  if (!Array.isArray(images) || !images.every((item) => typeof item === "string" && item.length > 0)) {
    throw new Error("images is a list of file paths.");
  }
  if (images.length > MAX_REFERENCES)
    throw new Error(`Antigravity takes at most ${MAX_REFERENCES} images.`);
  if (input.aspect !== undefined && !(typeof input.aspect === "string" && /^\d+:\d+$/.test(input.aspect))) {
    throw new Error("aspect is width:height, such as 16:9.");
  }
  if (input.path !== undefined && !(typeof input.path === "string" && input.path))
    throw new Error("path is a file path.");
  return { prompt, images, aspect: input.aspect, path: input.path };
}
async function format2(file) {
  const handle = await open2(file, "r");
  try {
    const head = Buffer.alloc(12);
    await handle.read(head, 0, 12, 0);
    if (head.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])))
      return ".png";
    if (head[0] === 255 && head[1] === 216 && head[2] === 255)
      return ".jpg";
    if (head.toString("latin1", 0, 4) === "RIFF" && head.toString("latin1", 8, 12) === "WEBP")
      return ".webp";
    if (/^GIF8[79]a/.test(head.toString("latin1", 0, 6)))
      return ".gif";
    return;
  } finally {
    await handle.close();
  }
}
function instruction(input, references) {
  return [
    `Generate exactly one image${references.length ? " from the image files listed below" : ""}, in a single attempt: do not retry or make variants, even if the result is not perfect.`,
    "Write no code, and do not draw the image any other way when image generation fails: say why it failed instead.",
    input.aspect ? `Aspect ratio: ${input.aspect}` : "",
    references.length ? `Image files, in order:
${references.join(`
`)}` : "",
    `What the image should show:
${input.prompt}`,
    "When it is done, reply with only the absolute path of the image file."
  ].filter(Boolean).join(`

`);
}
async function generated(answer, sessionId) {
  const folder = path4.join(os2.homedir(), ".gemini", "antigravity-cli", "brain", sessionId);
  const start = answer.lastIndexOf(folder + path4.sep);
  const named = start < 0 ? undefined : /^.*?\.(?:png|jpe?g|webp|gif)/i.exec(answer.slice(start))?.[0];
  if (!named)
    return;
  const [root, file] = await Promise.all([realpath(folder), realpath(named)]).catch(() => []);
  return root && file?.startsWith(root + path4.sep) ? file : undefined;
}
async function run(input, sources, signal, save) {
  await mkdir(TEMP, { recursive: true });
  const cwd = await mkdtemp(path4.join(TEMP, "antigravity-image-"));
  try {
    const references = [];
    for (const [index, source] of sources.entries()) {
      const info = await stat(source).catch(() => {
        return;
      });
      if (!info?.isFile())
        throw new Error(`Image not found: ${source}`);
      if (info.size > MAX_REFERENCE_BYTES)
        throw new Error(`${source} is larger than 20 MiB.`);
      const extension = await format2(source);
      if (!extension)
        throw new Error(`${source} is not a PNG, JPEG, WebP or GIF image.`);
      const copy = path4.join(cwd, `image-${index + 1}${extension}`);
      await copyFile(source, copy);
      references.push(copy);
    }
    let answer = "";
    const handlers = { update: () => {}, permission: async () => ({ outcome: { outcome: "cancelled" } }) };
    const agent = await connect(cwd, handlers, AbortSignal.any([signal, AbortSignal.timeout(SETUP_MS)]));
    const deadline = AbortSignal.timeout(TURN_MS);
    const ended = AbortSignal.any([signal, deadline]);
    const stop = () => void agent.close();
    ended.addEventListener("abort", stop, { once: true });
    try {
      ended.throwIfAborted();
      handlers.update = ({ sessionId, update }) => {
        if (sessionId === agent.sessionId && update.sessionUpdate === "agent_message_chunk" && update.content.type === "text")
          answer += update.content.text;
      };
      const response = await agent.prompt([{ type: "text", text: instruction(input, references) }]);
      const file = await generated(answer, agent.sessionId);
      const extension = file && await format2(file);
      debug("image.turn", { sessionId: agent.sessionId, stopReason: response.stopReason, file, answer });
      if (!file || !extension)
        throw new Error(`Antigravity made no image: ${answer.trim().slice(0, 1000) || response.stopReason}`);
      return await save(file, extension);
    } catch (error) {
      if (signal.aborted)
        throw new Error("The image was stopped.");
      if (deadline.aborted)
        throw new Error(`Antigravity did not finish the image within ${TURN_MS / 60000} minutes.`);
      throw error;
    } finally {
      ended.removeEventListener("abort", stop);
      await agent.close();
    }
  } finally {
    await rm(cwd, { recursive: true, force: true }).catch(() => {});
  }
}
function imageTool(runtime) {
  return {
    name: IMAGE_TOOL,
    description,
    input: inputSchema,
    options: { codemode: { pinned: true } },
    async execute(value, context) {
      const input = parse4(value);
      const { sessionID, agent, signal } = context;
      const cwd = await runtime.sessionDirectory(sessionID).catch(() => {
        return;
      }) ?? runtime.directory;
      const sources = input.images.map((file) => path4.resolve(cwd, file));
      const target = input.path ? path4.resolve(cwd, input.path) : undefined;
      await runtime.permission.assert({ sessionID, ...agent ? { agent } : {}, action: IMAGE_TOOL, resources: ["*"], save: ["*"], metadata: { ...input } });
      const ask = asker(runtime.permission, { sessionID, agent, cwd });
      const record = { toolCallId: context.id, title: "Antigravity image", rawInput: value };
      const allowWrite = async (file) => {
        if (!await ask({ action: "edit", paths: [file], files: [] }, record, signal))
          throw new Error(`OpenCode did not allow writing ${file}.`);
      };
      if (sources.length && !await ask({ action: "read", paths: sources }, record, signal))
        throw new Error("OpenCode did not allow reading the images.");
      if (target)
        await allowWrite(target);
      const saved = await run(input, sources, signal, async (file, extension) => {
        if (!target) {
          const folder = path4.join(TEMP, "generated-images");
          await mkdir(folder, { recursive: true });
          const copy = path4.join(folder, `antigravity-${Date.now()}-${context.id.replace(/[^\w-]/g, "").slice(-12)}${extension}`);
          await copyFile(file, copy);
          return copy;
        }
        const requested = path4.extname(target);
        const same = requested.toLowerCase() === extension || extension === ".jpg" && requested.toLowerCase() === ".jpeg";
        const final = same ? target : target.slice(0, target.length - requested.length) + extension;
        if (final !== target)
          await allowWrite(final);
        await mkdir(path4.dirname(final), { recursive: true });
        await copyFile(file, final);
        return final;
      });
      return { content: `Saved image: ${saved}`, metadata: { path: saved } };
    }
  };
}

// src/plugin/model.ts
import { randomUUID } from "node:crypto";
import path5 from "node:path";

// src/plugin/turn.ts
import { isDeepStrictEqual } from "node:util";
var cancelled = () => ({ outcome: { outcome: "cancelled" } });
var UNSUPPORTED_PERMISSION = "[Denied by OpenCode: this Antigravity action has no matching OpenCode permission, so it is denied by default.]";
var CLAIM_WAIT_MS = 2000;
function mergeUpdate(current, next) {
  return {
    ...current,
    ...next,
    ...next.content == null && current.content != null ? { content: current.content } : {},
    ...next.rawOutput === undefined && current.rawOutput !== undefined ? { rawOutput: current.rawOutput } : {},
    ...next.rawInput === undefined && current.rawInput !== undefined ? { rawInput: current.rawInput } : {}
  };
}
function samePermissionTarget(expected, actual) {
  if (!actual || expected.action !== actual.action)
    return false;
  if (expected.action === "edit" && actual.action === "edit") {
    if (!isDeepStrictEqual(expected.paths, actual.paths))
      return false;
    return expected.files.length === 0 || isDeepStrictEqual(expected.files, actual.files);
  }
  return isDeepStrictEqual(expected, actual);
}
function translator(options) {
  const { emit, cwd, signal } = options;
  const meta = { [PROVIDER_ID]: { cursor: options.cursor } };
  const tools = new Map;
  let active;
  let counter = 0;
  const nextID = () => `${options.cursor}:${++counter}`;
  const end = () => {
    if (!active)
      return;
    emit({ type: active.type === "text" ? "text-end" : "reasoning-end", id: active.id, providerMetadata: meta });
    active = undefined;
  };
  const publish = (entry) => {
    if (entry.emitted)
      return;
    end();
    entry.emitted = true;
    emit({
      type: "tool-call",
      toolCallId: entry.id,
      toolName: entry.name,
      input: JSON.stringify(entry.input),
      providerExecuted: true,
      providerMetadata: meta
    });
  };
  const settle = (entry, outcome) => {
    publish(entry);
    entry.settled = true;
    const result = outcome ?? format(entry.name, entry.update, entry.input, cwd);
    const text = entry.unsupported ? [result.text, UNSUPPORTED_PERMISSION].filter(Boolean).join(`
`) : result.text;
    emit({
      type: "tool-result",
      toolCallId: entry.id,
      toolName: entry.name,
      result: text || "(no output)",
      isError: result.failed,
      providerMetadata: meta
    });
  };
  const waiters = [];
  const orphans = [];
  const unclaimed = (tool, input) => {
    let first;
    for (const entry of tools.values()) {
      if (!entry.bridge || entry.bridge.claimed || entry.settled || entry.name !== tool)
        continue;
      if (isDeepStrictEqual(entry.input, input))
        return entry;
      first ??= entry;
    }
    return first;
  };
  const take = (entry, input) => {
    entry.bridge = { claimed: true };
    entry.input = input;
    publish(entry);
    return entry.id;
  };
  const orphan = (tool, input) => {
    const entry = { id: nextID(), name: tool, input, update: { toolCallId: "" }, emitted: false, settled: false, unsupported: false };
    orphans.push(entry);
    return entry;
  };
  const tool = (update) => {
    let entry = tools.get(update.toolCallId);
    if (!entry) {
      const normalized = normalize(update, cwd);
      const call = bridged(update);
      const waiter = call && waiters.find((item) => item.tool === normalized.name);
      const adopted = call && !waiter ? orphans.find((item) => item.name === normalized.name) : undefined;
      if (adopted) {
        orphans.splice(orphans.indexOf(adopted), 1);
        adopted.update = update;
        entry = adopted;
      } else {
        entry = {
          id: nextID(),
          ...normalized,
          update,
          emitted: false,
          settled: false,
          unsupported: false,
          ...call ? { bridge: { claimed: false } } : {},
          ...schemaRead(update) ? { hidden: true } : {}
        };
      }
      tools.set(update.toolCallId, entry);
      if (waiter) {
        waiters.splice(waiters.indexOf(waiter), 1);
        waiter.take(entry);
      }
    } else if (!entry.settled) {
      entry.update = mergeUpdate(entry.update, update);
      if (!entry.emitted)
        Object.assign(entry, normalize(entry.update, cwd));
    }
    if (entry.settled || entry.hidden)
      return entry;
    const status = entry.update.status;
    if (status === "completed" || status === "failed")
      settle(entry);
    else if (status === "in_progress" && !entry.bridge)
      publish(entry);
    return entry;
  };
  const text = (type, delta) => {
    if (active?.type !== type) {
      end();
      active = { type, id: nextID() };
      emit({ type: type === "text" ? "text-start" : "reasoning-start", id: active.id });
    }
    emit({ type: type === "text" ? "text-delta" : "reasoning-delta", id: active.id, delta });
  };
  return {
    update(update) {
      if (signal.aborted)
        return;
      switch (update.sessionUpdate) {
        case "tool_call":
        case "tool_call_update":
          tool(update);
          return;
        case "plan": {
          const todos = parseTodos(update.entries.map((item) => ({ title: item.content, status: item.status })));
          if (!todos?.length)
            return;
          end();
          const id = nextID();
          emit({ type: "tool-call", toolCallId: id, toolName: TODO_TOOL, input: JSON.stringify({ todos }), providerExecuted: true, providerMetadata: meta });
          emit({ type: "tool-result", toolCallId: id, toolName: TODO_TOOL, result: summarizeTodos(todos), providerMetadata: meta });
          return;
        }
        case "agent_message_chunk":
        case "agent_thought_chunk":
          if (update.content.type !== "text" || !update.content.text)
            return;
          text(update.sessionUpdate === "agent_message_chunk" ? "text" : "reasoning", update.content.text);
          return;
      }
    },
    async permission(request) {
      debug("agy.permission", { tool: request.toolCall.toolCallId, kind: request.toolCall.kind, name: request.toolCall.name, options: request.options.map((option) => option.kind) });
      if (signal.aborted)
        return cancelled();
      const allow = request.options.find((option) => option.kind === "allow_once");
      const reject = request.options.find((option) => option.kind === "reject_once");
      const rejected = () => reject ? { outcome: { outcome: "selected", optionId: reject.optionId } } : cancelled();
      const existing = tools.get(request.toolCall.toolCallId);
      const entry = existing ?? tool(request.toolCall);
      if (entry.settled)
        return cancelled();
      if (entry.bridge || entry.hidden)
        return allow ? { outcome: { outcome: "selected", optionId: allow.optionId } } : cancelled();
      const candidate = existing ? mergeUpdate(entry.update, request.toolCall) : entry.update;
      const translated = normalize(candidate, cwd);
      if (!entry.emitted) {
        entry.update = candidate;
        Object.assign(entry, translated);
      }
      const sameKind = entry.update.kind == null || request.toolCall.kind == null || request.toolCall.kind === entry.update.kind;
      const matches = translated.name === entry.name && isDeepStrictEqual(translated.input, entry.input) && (entry.permission === undefined ? sameKind : samePermissionTarget(entry.permission, translated.permission));
      publish(entry);
      if (!matches || !translated.permission) {
        entry.unsupported = true;
        return rejected();
      }
      if (!allow)
        return cancelled();
      const approved = { name: translated.name, input: translated.input, permission: translated.permission };
      const allowed = await options.ask(translated.permission, entry.update, signal).catch(() => false);
      if (signal.aborted || entry.settled)
        return cancelled();
      if (!allowed)
        return rejected();
      const now = normalize(mergeUpdate(entry.update, request.toolCall), cwd);
      if (now.name !== approved.name || !isDeepStrictEqual(now.input, approved.input) || !isDeepStrictEqual(now.permission, approved.permission)) {
        entry.unsupported = true;
        return cancelled();
      }
      return { outcome: { outcome: "selected", optionId: allow.optionId } };
    },
    claim(tool, input) {
      const found = unclaimed(tool, input);
      if (found)
        return Promise.resolve(take(found, input));
      return new Promise((resolve) => {
        const waiter = {
          tool,
          input,
          take: (entry) => {
            clearTimeout(timer);
            resolve(take(entry, input));
          }
        };
        const timer = setTimeout(() => {
          waiters.splice(waiters.indexOf(waiter), 1);
          resolve(take(orphan(tool, input), input));
        }, CLAIM_WAIT_MS);
        waiters.push(waiter);
      });
    },
    result(id, text, failed) {
      const entry = [...tools.values(), ...orphans].find((item) => item.id === id);
      if (!entry || entry.settled || signal.aborted)
        return;
      settle(entry, { text, failed });
    },
    finish() {
      end();
      for (const waiter of waiters.splice(0))
        waiter.take(orphan(waiter.tool, waiter.input));
      for (const entry of new Set([...tools.values(), ...orphans])) {
        if (entry.settled || entry.hidden)
          continue;
        publish(entry);
        entry.settled = true;
        emit({
          type: "tool-result",
          toolCallId: entry.id,
          toolName: entry.name,
          result: "Antigravity reported no result for this step.",
          isError: true,
          providerMetadata: meta
        });
      }
    },
    meta
  };
}
function usage(reported, snapshot) {
  const output = Math.max(0, reported?.outputTokens ?? 0);
  const reasoning = Math.max(0, reported?.thoughtTokens ?? 0);
  let input = Math.max(0, reported?.inputTokens ?? 0);
  let read = Math.max(0, reported?.cachedReadTokens ?? 0);
  let write = Math.max(0, reported?.cachedWriteTokens ?? 0);
  if (!reported && snapshot) {
    input = Math.max(0, Math.floor(snapshot.used));
    read = 0;
    write = 0;
  } else if (snapshot && Number.isFinite(snapshot.used) && snapshot.used >= 0 && input + read + write > 0) {
    const target = Math.max(0, Math.floor(snapshot.used) - output);
    const prompt = input + read + write;
    if (target < prompt) {
      const ratio = target / prompt;
      read = Math.round(read * ratio);
      write = Math.min(target - read, Math.round(write * ratio));
      input = Math.max(0, target - read - write);
    }
  }
  return {
    inputTokens: { total: input + read + write, noCache: input, cacheRead: read, cacheWrite: write },
    outputTokens: { total: output, text: Math.max(0, output - reasoning), reasoning }
  };
}

// src/plugin/model.ts
var KIND_HEADER = "x-antigravity-kind";
var SESSION_HEADER = "x-opencode-session-id";
var SETUP_MS2 = 60000;
var IDLE_MS = 10 * 60000;
var COMPACTION_NOTE = "Do not invoke any tools or modify any files. Output only the summary.";
var cancelled2 = async () => ({ outcome: { outcome: "cancelled" } });
var invalidSession = (error) => error instanceof Error && /session.*(?:not found|expired|invalid|unknown|closed|does not exist)|(?:unknown|invalid|no such) session|agy acp exited|connection closed/i.test(error.message);
var owners = new Map;
async function drop(sessionID, owner = owners.get(sessionID)) {
  if (!owner)
    return;
  clearTimeout(owner.idle);
  if (owners.get(sessionID) === owner)
    owners.delete(sessionID);
  owner.link?.close();
  await owner.agent.close();
}
var closeAll = () => Promise.all([...owners.keys()].map((id) => drop(id)));
async function bridge(runtime, sessionID) {
  if (!runtime.tools)
    return;
  const chat = { sessionID, tools: runtime.tools, permission: runtime.permission, offered: () => runtime.offered.get(sessionID) };
  try {
    const systemPrompt = await guidance(chat);
    if (!systemPrompt)
      return;
    return { link: await register(chat), systemPrompt };
  } catch (error) {
    debug("bridge.unavailable", error);
    return;
  }
}
async function open3(runtime, sessionID, cwd, signal, resume) {
  const handlers = { update: () => {}, permission: cancelled2 };
  const tools = await bridge(runtime, sessionID);
  let agent;
  try {
    agent = await connect(cwd, handlers, AbortSignal.any([signal, AbortSignal.timeout(SETUP_MS2)]), resume ? { sessionId: resume } : undefined, {
      mcpServers: tools ? [tools.link.server] : [],
      systemPrompt: tools?.systemPrompt
    });
  } catch (error) {
    tools?.link.close();
    throw error;
  }
  const owner = { agent, cwd, handlers, busy: false, link: tools?.link };
  owners.set(sessionID, owner);
  agent.closed.then(() => drop(sessionID, owner)).catch(() => {});
  return owner;
}
var readMapping = (value) => isRecord2(value) && typeof value.acpSessionId === "string" && typeof value.cwd === "string" && typeof value.cursor === "string" ? { acpSessionId: value.acpSessionId, cwd: value.cwd, cursor: value.cursor } : undefined;
var errorText2 = (error) => {
  const message = error instanceof Error ? error.message : isRecord2(error) && typeof error.message === "string" ? error.message : String(error);
  return message.startsWith("Antigravity") ? message : `Antigravity: ${message}`;
};

class AntigravityModel {
  modelId;
  runtime;
  specificationVersion = "v3";
  provider = PROVIDER_ID;
  supportedUrls = {};
  constructor(modelId, runtime) {
    this.modelId = modelId;
    this.runtime = runtime;
  }
  async doGenerate() {
    throw new Error("Antigravity models only stream");
  }
  async doStream(options) {
    const abort = new AbortController;
    const signal = options.abortSignal ? AbortSignal.any([abort.signal, options.abortSignal]) : abort.signal;
    const settings = options.providerOptions?.[PROVIDER_ID];
    const acpModelID = isRecord2(settings) && typeof settings.acpModelID === "string" ? settings.acpModelID : this.modelId;
    const headers = options.headers ?? {};
    const sessionID = headers[SESSION_HEADER];
    const kind = headers[KIND_HEADER] ?? "primary";
    let done = false;
    const stream = new ReadableStream({
      start: (controller) => {
        const emit = (part) => {
          if (!done)
            controller.enqueue(part);
        };
        emit({ type: "stream-start", warnings: [] });
        const run = sessionID && (kind === "primary" || kind === "compaction") ? this.turn({ sessionID, kind, acpModelID, options, emit, signal }) : this.once({ acpModelID, options, emit, signal });
        run.then(() => {
          if (done)
            return;
          done = true;
          controller.close();
        }, (error) => {
          debug("turn.failed", error);
          if (done)
            return;
          done = true;
          if (signal.aborted)
            controller.close();
          else
            controller.error(new Error(errorText2(error)));
        });
      },
      cancel: () => {
        done = true;
        abort.abort();
      }
    });
    return { stream };
  }
  async turn(input) {
    const { sessionID, signal, emit } = input;
    const runtime = this.runtime;
    const compaction = input.kind === "compaction";
    const cwd = await runtime.sessionDirectory(sessionID).catch(() => {
      return;
    }) ?? runtime.directory;
    const key = `session:${sessionID}`;
    const saved = readMapping(await runtime.storage.get(key).catch(() => {
      return;
    }));
    const { prior, current, cursor, after } = split(input.options.prompt);
    const resumable = saved && saved.acpSessionId && cursor && saved.cursor === cursor && saved.cwd === cwd ? saved : undefined;
    let owner = owners.get(sessionID);
    if (owner?.busy)
      throw new Error("Antigravity is still working on the previous turn of this chat.");
    if (owner && (!resumable || owner.agent.sessionId !== resumable.acpSessionId || owner.cwd !== cwd)) {
      await drop(sessionID, owner);
      owner = undefined;
    }
    let fresh = !resumable;
    const start = async () => {
      if (owner)
        return owner;
      if (!resumable)
        return open3(runtime, sessionID, cwd, signal);
      try {
        return await open3(runtime, sessionID, cwd, signal, resumable.acpSessionId);
      } catch (error) {
        signal.throwIfAborted();
        if (error instanceof Error && error.name === "AgyMissingError")
          throw error;
        fresh = true;
        return open3(runtime, sessionID, cwd, signal);
      }
    };
    owner = await start();
    try {
      await owner.agent.select(input.acpModelID);
    } catch (error) {
      if (fresh || !invalidSession(error) || signal.aborted)
        throw error;
      await drop(sessionID, owner);
      fresh = true;
      owner = await open3(runtime, sessionID, cwd, signal);
      await owner.agent.select(input.acpModelID);
    }
    debug("turn", { sessionID, kind: input.kind, model: input.acpModelID, fresh, cwd, history: (fresh ? prior : after).length, current: current.length });
    await runtime.storage.remove(key).catch(() => {});
    const turnCursor = randomUUID();
    const prompt = blocks(fresh ? prior : after, current, {
      image: owner.agent.image,
      instructions: fresh ? runtime.instructions.get(sessionID) : undefined
    });
    if (compaction)
      prompt.push({ type: "text", text: COMPACTION_NOTE });
    if (!prompt.length)
      throw new Error("There is nothing new to send to Antigravity.");
    const translate = translator({
      emit,
      cwd,
      cursor: turnCursor,
      signal,
      ask: asker(runtime.permission, { sessionID, agent: runtime.agents.get(sessionID), cwd })
    });
    let snapshot;
    const agent = owner.agent;
    owner.handlers.update = ({ sessionId, update }) => {
      if (sessionId !== agent.sessionId)
        return;
      if (update.sessionUpdate === "usage_update") {
        snapshot = { used: update.used, size: update.size };
        return;
      }
      translate.update(update);
    };
    owner.handlers.permission = compaction ? cancelled2 : (request) => request.sessionId === agent.sessionId ? translate.permission(request) : cancelled2();
    if (owner.link && !compaction) {
      owner.link.turn = { agent: runtime.agents.get(sessionID), signal, claim: translate.claim, result: translate.result };
    }
    clearTimeout(owner.idle);
    owner.busy = true;
    const turnOwner = owner;
    let kill;
    const stop = () => {
      agent.cancel().catch(() => {});
      kill = setTimeout(() => void drop(sessionID, turnOwner), 2000);
    };
    signal.addEventListener("abort", stop, { once: true });
    let response;
    try {
      response = await agent.prompt(prompt);
    } finally {
      signal.removeEventListener("abort", stop);
      turnOwner.busy = false;
      turnOwner.handlers.update = () => {};
      turnOwner.handlers.permission = cancelled2;
      if (turnOwner.link)
        turnOwner.link.turn = undefined;
      if (owners.get(sessionID) === turnOwner)
        turnOwner.idle = setTimeout(() => void drop(sessionID, turnOwner), IDLE_MS);
      turnOwner.idle?.unref?.();
    }
    clearTimeout(kill);
    translate.finish();
    if (snapshot && snapshot.size > 0)
      runtime.onContextLimit(input.acpModelID, snapshot.size);
    if (response.stopReason === "refusal")
      throw new Error("Antigravity refused to answer.");
    if (compaction)
      await drop(sessionID, turnOwner);
    else
      await runtime.storage.set(key, { acpSessionId: agent.sessionId, cwd, cursor: turnCursor }).catch(() => {});
    if (signal.aborted)
      return;
    emit({
      type: "finish",
      finishReason: { unified: response.stopReason === "max_tokens" ? "length" : "stop", raw: response.stopReason },
      usage: usage(response.usage, snapshot),
      providerMetadata: translate.meta
    });
  }
  async once(input) {
    const { system, prior, current } = split(input.options.prompt);
    const handlers = { update: () => {}, permission: cancelled2 };
    const agent = await connect(this.runtime.directory, handlers, AbortSignal.any([input.signal, AbortSignal.timeout(SETUP_MS2)]));
    try {
      await agent.select(input.acpModelID);
      const translate = translator({ emit: input.emit, cwd: this.runtime.directory, cursor: randomUUID(), signal: input.signal, ask: async () => false });
      handlers.update = ({ update }) => translate.update(update);
      const prompt = blocks(prior, current, { image: agent.image, instructions: system.join(`

`) || undefined });
      const stop = () => void agent.cancel().catch(() => {});
      input.signal.addEventListener("abort", stop, { once: true });
      const response = await agent.prompt(prompt).finally(() => input.signal.removeEventListener("abort", stop));
      translate.finish();
      if (input.signal.aborted)
        return;
      input.emit({
        type: "finish",
        finishReason: { unified: response.stopReason === "max_tokens" ? "length" : "stop", raw: response.stopReason },
        usage: usage(response.usage, undefined)
      });
    } finally {
      await agent.close();
    }
  }
}
function sessionFolder(session) {
  const directory = session?.location?.directory;
  if (!directory)
    return;
  return session.subpath ? path5.join(directory, session.subpath) : directory;
}

// src/plugin/index.ts
var PACKAGE = "aisdk:@openchamber/antigravity";
var CATALOG_KEY = "catalog";
var REFRESH_MS = 60 * 60000;
var RETRY_MS = 5 * 60000;
var SETUP_POLL_MS = 20000;
var TITLE_MAX = 60;
var catalog;
var discovering;
var failedAt = 0;
var awaitingSetup = false;
var setupCheckedAt = 0;
var runtimes = 0;
var reloads = new Set;
var readCatalog = (value) => isRecord2(value) && Array.isArray(value.models) && typeof value.image === "boolean" && isRecord2(value.limits) && typeof value.checked === "number" ? value : undefined;
function toModel(model, image, limits) {
  return {
    id: model.id,
    modelID: model.modelID,
    providerID: PROVIDER_ID,
    name: model.name,
    variants: model.variants,
    capabilities: { tools: false, input: image ? ["text", "image"] : ["text"], output: ["text"] },
    time: { released: 0 },
    cost: [],
    status: "active",
    enabled: true,
    limit: { context: limits[model.id] ?? 0, output: 0 }
  };
}
function textOf2(content) {
  if (typeof content === "string")
    return content;
  if (!Array.isArray(content))
    return "";
  return content.map((part) => isRecord2(part) && part.type === "text" && typeof part.text === "string" ? part.text : "").filter(Boolean).join(" ");
}
function localTitle(messages) {
  const first = messages.find((message) => isRecord2(message) && message.role === "user");
  const request = textOf2(isRecord2(first) ? first.content : undefined);
  const quoted = /<message>([\s\S]*?)<\/message>/.exec(request)?.[1] ?? request;
  const text = quoted.replace(/\s+/g, " ").trim();
  if (!text)
    return "Antigravity chat";
  if (text.length <= TITLE_MAX)
    return text;
  const cut = text.slice(0, TITLE_MAX);
  const space = cut.lastIndexOf(" ");
  return `${(space > TITLE_MAX / 2 ? cut.slice(0, space) : cut).trimEnd()}…`;
}
function instructionsOf(system) {
  const texts = [];
  for (const part of system) {
    if (!isRecord2(part) || !isRecord2(part.metadata) || !isRecord2(part.metadata.experimental))
      continue;
    const entries = part.metadata.experimental.instructions;
    if (!Array.isArray(entries))
      continue;
    for (const entry of entries) {
      if (isRecord2(entry) && typeof entry.text === "string" && entry.text.trim()) {
        texts.push(typeof entry.key === "string" ? `<!-- ${entry.key} -->
${entry.text.trim()}` : entry.text.trim());
      }
    }
  }
  return texts.join(`

`);
}
var plugin_default = {
  id: "openchamber-antigravity",
  async setup(ctx) {
    runtimes++;
    debug("setup", { directory: ctx.location.directory, cached: Boolean(catalog) });
    catalog ??= readCatalog(await ctx.storage.get(CATALOG_KEY).catch(() => {
      return;
    }));
    let builtin = false;
    const runtime = {
      directory: ctx.location.directory,
      storage: ctx.storage,
      permission: ctx.permission,
      sessionDirectory: async (sessionID) => sessionFolder(await ctx.session.get({ sessionID })),
      instructions: new Map,
      agents: new Map,
      offered: new Map,
      tools: typeof ctx.tool?.list === "function" ? ctx.tool : undefined,
      onContextLimit(acpModelID, size) {
        if (!catalog)
          return;
        const id = catalogID(catalog.models, acpModelID);
        if (!id || catalog.limits[id] === size)
          return;
        catalog = { ...catalog, limits: { ...catalog.limits, [id]: size } };
        ctx.storage.set(CATALOG_KEY, catalog).catch(() => {});
        for (const reload of reloads)
          reload().catch(() => {});
      }
    };
    const refresh = () => {
      const complete = catalog?.models.every((model) => catalog?.limits[model.id]);
      if (catalog && complete && Date.now() - catalog.checked <= REFRESH_MS)
        return;
      if (Date.now() - failedAt < RETRY_MS)
        return;
      discovering ??= discover(ctx.location.directory, AbortSignal.timeout(60000)).then(async (found) => {
        debug("discover.done", { models: found.models.map((model) => model.id) });
        awaitingSetup = false;
        const previous = catalog;
        catalog = { ...found, limits: { ...previous?.limits ?? {}, ...found.limits }, checked: Date.now() };
        await ctx.storage.set(CATALOG_KEY, catalog).catch(() => {});
        const { checked: _before, ...was } = previous ?? { checked: 0 };
        const { checked: _now, ...now } = catalog;
        if (!isDeepStrictEqual2(was, now))
          await Promise.all([...reloads].map((run) => run().catch(() => {})));
      }).catch(async (error) => {
        failedAt = Date.now();
        awaitingSetup = !await signedIn();
        debug("discover.failed", { error: String(error), awaitingSetup });
      }).finally(() => {
        discovering = undefined;
      });
    };
    await ctx.provider.transform((editor) => {
      const existing = editor.get(PROVIDER_ID);
      builtin = existing !== undefined && existing.provider.package !== PACKAGE;
      if (builtin)
        return;
      refresh();
      editor.add({
        info: { id: PROVIDER_ID, name: "Google Antigravity", activation: "auto", package: PACKAGE },
        models: (catalog?.models ?? []).map((model) => toModel(model, catalog?.image ?? false, catalog?.limits ?? {}))
      });
    });
    await ctx.tool?.transform?.((editor) => {
      if (catalog)
        editor.add(imageTool(runtime));
    });
    const reload = async () => {
      await ctx.provider.reload();
      await ctx.tool?.reload?.();
    };
    reloads.add(reload);
    const ticker = setInterval(() => {
      if (!builtin)
        refresh();
    }, RETRY_MS);
    ticker.unref?.();
    const setup = setInterval(() => {
      if (builtin || !awaitingSetup || Date.now() - setupCheckedAt < SETUP_POLL_MS / 2)
        return;
      setupCheckedAt = Date.now();
      signedIn().then((ready) => {
        if (!ready || !awaitingSetup)
          return;
        awaitingSetup = false;
        failedAt = 0;
        refresh();
      });
    }, SETUP_POLL_MS);
    setup.unref?.();
    await ctx.aisdk.hook("sdk", (event) => {
      if (event.package !== PACKAGE.slice("aisdk:".length) && event.package !== PACKAGE)
        return;
      event.sdk = { languageModel: (modelID) => new AntigravityModel(modelID, runtime) };
    }, { providerID: PROVIDER_ID });
    const scoped = { providerID: PROVIDER_ID };
    await ctx.session.hook("model.request", (event) => {
      if (builtin)
        return;
      event.headers[KIND_HEADER] = event.kind;
      if (event.kind === "primary")
        runtime.agents.set(event.sessionID, event.agent);
    }, scoped);
    await ctx.session.hook("title", (event) => {
      if (!builtin)
        event.result = localTitle(event.messages);
    }, scoped);
    await ctx.session.hook("context", (event) => {
      if (builtin)
        return;
      const text = instructionsOf(event.system);
      if (text)
        runtime.instructions.set(event.sessionID, text);
      if (isRecord2(event.tools))
        runtime.offered.set(event.sessionID, new Set(Object.keys(event.tools)));
      debug("context", { sessionID: event.sessionID, tools: isRecord2(event.tools) ? Object.keys(event.tools) : undefined });
    }, scoped);
    await ctx.session.hook("retry", (event) => {
      if (!builtin)
        event.decision = { retry: false };
    }, scoped);
    return async () => {
      clearInterval(ticker);
      clearInterval(setup);
      reloads.delete(reload);
      if (--runtimes > 0)
        return;
      await closeAll();
      closeBridge();
    };
  }
};
export {
  plugin_default as default
};
