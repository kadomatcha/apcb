const JsConfuser = require("js-confuser");

class Encrypt {
  async simple(code) {
    if (!code) throw new Error("Code required");

    try {
      const obfuscated = await JsConfuser.obfuscate(code, {
        target: "node",
        compact: true,
        renameVariables: true,
        stringEncoding: true,
        stringConcealing: true
      });

      return obfuscated.code || obfuscated;
    } catch (err) {
      throw new Error(err.message);
    }
  }
}

module.exports = new Encrypt();
