declare module 'aes-js' {
  export class Counter {
    constructor(initialValue?: number | Uint8Array);
  }

  export namespace ModeOfOperation {
    export class ctr {
      constructor(key: Uint8Array, counter?: Counter);
      encrypt(bytes: Uint8Array): Uint8Array;
      decrypt(bytes: Uint8Array): Uint8Array;
    }
  }

  export namespace utils {
    export const hex: {
      fromBytes(bytes: Uint8Array): string;
      toBytes(hex: string): Uint8Array;
    };
    export const utf8: {
      fromBytes(bytes: Uint8Array): string;
      toBytes(text: string): Uint8Array;
    };
  }
}
