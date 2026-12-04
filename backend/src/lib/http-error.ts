export class HttpError extends Error {
  status: number;
  field?: string; // какое поле формы виновато

  constructor(status: number, message: string, field?: string) {
    super(message);
    this.status = status;
    this.field = field;
  }
}
