export interface RequestHandlerContext {
    req: {
      method: string;

      header: (name: string) => string | undefined;
      text: () => Promise<string>;
      json: () => Promise<unknown>;
      url: () => Promise<string>;
      formData: () => Promise<FormData>;
    };
  }