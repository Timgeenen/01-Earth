type Callback = (...args: unknown[]) => void;
type OrderedCallbacks = Callback[][];
type CallbackMap = Record<string, OrderedCallbacks>;

export default class Events {
	callbacks: CallbackMap;

	constructor() {
		this.callbacks = {};
	}

	public on(_name: string, _callback: Callback, _order: number = 1): this {
		// Create callbacks array if needed
		if (!(this.callbacks[_name] instanceof Array)) this.callbacks[_name] = [];

		// Create order array if needed
		if (!(this.callbacks[_name][_order] instanceof Array)) this.callbacks[_name][_order] = [];

		// Save callback
		this.callbacks[_name][_order].push(_callback);

		return this;
	}

	public off(_name: string, _callback: Callback | null = null): this {
		// Remove specific
		if (typeof _callback === 'function') {
			for (const order in this.callbacks[_name]) {
				// Find
				const callbacks = this.callbacks[_name][Number(order)];
				if (!callbacks) continue;
				const index = callbacks.indexOf(_callback);

				if (index !== -1) callbacks.splice(index, 1);
			}
		}

		// Remove all
		else {
			if (this.callbacks[_name] instanceof Array) delete this.callbacks[_name];
		}

		return this;
	}

	public trigger(_name: string, _arguments: unknown[] = []): this {
		if (this.callbacks[_name] instanceof Array) {
			for (const order in this.callbacks[_name]) {
				for (const _callbackFunction of this.callbacks[_name][Number(order)] ?? []) {
					_callbackFunction.apply(this, _arguments);
				}
			}
		}

		return this;
	}
}
