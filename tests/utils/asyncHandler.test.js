const { asyncHandler } = require("../../src/utils/asyncHandler");

describe("asyncHandler", () => {
  test("execute la fonction et retourne le resultat", async () => {
    const req = {};
    const res = { json: jest.fn() };
    const next = jest.fn();

    const handler = asyncHandler(async (_req, res) => {
      return res.json({ ok: true });
    });

    await handler(req, res, next);

    expect(res.json).toHaveBeenCalledWith({ ok: true });
    expect(next).not.toHaveBeenCalled();
  });

  test("transmet les erreurs au middleware next", async () => {
    const req = {};
    const res = {};
    const next = jest.fn();
    const error = new Error("Echec.");

    const handler = asyncHandler(async () => {
      throw error;
    });

    await handler(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
