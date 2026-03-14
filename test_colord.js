const { colord, extend } = require("colord");
const harmonies = require("colord/plugins/harmonies");
// extend([harmonies]); // This might fail if the plugin is not installed/exported this way.

console.log("Colord installed:", typeof colord);
try {
    const c = colord("#ff0000");
    console.log("Color parsed:", c.toHex());
    console.log("Rotate:", c.rotate(180).toHex());
} catch (e) {
    console.error("Error:", e);
}
