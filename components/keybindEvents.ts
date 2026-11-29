export const mouseButtonToKeyStruct = (button: number) => {
  if (!Number.isInteger(button) || button < 0 || button > 4) return undefined

  return {
    name: `Mouse ${button + 1}`,
    code: `Mouse${button}`,
  }
}
