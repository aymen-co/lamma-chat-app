'use strict';

// Error type controllers throw; the error middleware turns it into a JSON response.
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const badRequest = (msg) => new HttpError(400, msg);
const forbidden = (msg = 'You are not allowed to do that.') => new HttpError(403, msg);
const notFoundError = (msg = 'Not found.') => new HttpError(404, msg);

module.exports = { HttpError, badRequest, forbidden, notFoundError };
