import type { ObjectDirective } from 'vue'

/** Selects an input's content when it gets focus. A second click places the cursor as usual. */
export const vSelectOnFocus: ObjectDirective<HTMLInputElement> = {
  mounted(input) {
    let justFocused = false
    input.addEventListener('focus', () => {
      justFocused = true
      input.select()
    })
    // The click that gives focus also places the cursor, which undoes the selection
    input.addEventListener('click', () => {
      if (justFocused) input.select()
      justFocused = false
    })
    input.addEventListener('blur', () => { justFocused = false })
  }
}
