import tsParser from "@typescript-eslint/parser";
import vue from "eslint-plugin-vue";

export default [
	{ ignores: ["dist/", "overlay_files/"] },
	// Only makes ESLint understand .vue files: no style rules
	...vue.configs["flat/base"],
	{
		files: ["**/*.vue"],
		languageOptions: { parserOptions: { parser: tsParser } },
		rules: {
			"vue/block-order": ["error", { order: ["template", "script", "style"] }],
		},
	},
];
