import { css, classes } from './KeybindInput.tsx.scss'
import { mouseButtonToKeyStruct } from './keybindEvents.js'

const {
  solid: {
    createSignal,
    onCleanup
  },
  ui: {
    Text,
    injectCss
  }
} = shelter

interface Props {
  initialKeybind: KeyStruct[]
  onKeybindChange(keybind: KeyStruct[]): void

  // style overrides
  style?: string
  disabled?: boolean
}

let injectedCss = false

export function KeybindInput(props: Props) {
  if (!injectedCss) {
    injectedCss = true
    injectCss(css)
  }

  const [recording, setRecording] = createSignal(false)
  const [keybind, setKeybind] = createSignal<KeyStruct[]>(props.initialKeybind || [])
  const [keysPressed, setKeysPressed] = createSignal<KeyStruct[]>([])

  const pressKey = (keycode: KeyStruct) => {
    setKeysPressed([...keysPressed(), keycode])

    if (keycode.name.length === 1) {
      keycode.name = keycode.name.toUpperCase()
    }

    // clear keybind if its a new keybind
    if (keysPressed().length === 1) {
      setKeybind([keycode])
      return
    }

    // If the key is already in the keybind, don't add it again
    if (keybind().find((k) => k.code === keycode.code)) {
      return
    }

    // if ctrl, alt, or shift, add it to the front of the keybind
    switch (keycode.name) {
    case 'Control':
    case 'Alt':
    case 'Shift':
    case 'Meta':
      setKeybind([keycode, ...keybind()])
      break
    default:
      setKeybind([...keybind(), keycode])
    }
  }

  const releaseKey = (code: string) => {
    setKeysPressed(keysPressed().filter((k) => k.code !== code))
  }

  const keyDown = (e: KeyboardEvent) => {
    pressKey({
      name: e.key,
      code: e.code,
    })
  }

  const keyUp = (e: KeyboardEvent) => {
    releaseKey(e.code)
  }

  const isStopRecordingClick = (e: MouseEvent) => {
    return e.button === 0 &&
      e.target instanceof Element &&
      e.target.closest(`.${classes.keybindButton}`)
  }

  const mouseDown = (e: MouseEvent) => {
    if (isStopRecordingClick(e)) return

    const keycode = mouseButtonToKeyStruct(e.button)
    if (!keycode) return

    e.preventDefault()
    e.stopPropagation()
    pressKey(keycode)
  }

  const mouseUp = (e: MouseEvent) => {
    if (isStopRecordingClick(e)) return

    const keycode = mouseButtonToKeyStruct(e.button)
    if (!keycode) return

    e.preventDefault()
    e.stopPropagation()
    releaseKey(keycode.code)
  }

  const preventMouseDefault = (e: MouseEvent) => {
    if (isStopRecordingClick(e)) return

    e.preventDefault()
    e.stopPropagation()
  }

  const removeRecordingListeners = () => {
    window.removeEventListener('keydown', keyDown)
    window.removeEventListener('keyup', keyUp)
    window.removeEventListener('mousedown', mouseDown, true)
    window.removeEventListener('mouseup', mouseUp, true)
    window.removeEventListener('auxclick', preventMouseDefault, true)
    window.removeEventListener('contextmenu', preventMouseDefault, true)
  }

  const addRecordingListeners = () => {
    window.addEventListener('keydown', keyDown)
    window.addEventListener('keyup', keyUp)
    window.addEventListener('mousedown', mouseDown, true)
    window.addEventListener('mouseup', mouseUp, true)
    window.addEventListener('auxclick', preventMouseDefault, true)
    window.addEventListener('contextmenu', preventMouseDefault, true)
  }

  onCleanup(removeRecordingListeners)

  const setRecordingState = () => {
    if (recording()) {
      removeRecordingListeners()

      // Set the keybind
      props.onKeybindChange(keybind())

      setRecording(false)

      return
    }

    // Clear the keybind
    setKeybind([])

    // Create event listeners to set the keybind based on what is being held down
    addRecordingListeners()

    setRecording(true)
  }

  return (
    <div
      class={classes.keybindContainer + ' ' + (recording() ? classes.recording : null)}
      style={props.style}
    >
      <div class={classes.keybindInput}>
        <Text class={!keybind().length ? classes.keybindPlaceholder : ''}>
          {
            keybind().length ? keybind().map((k, i) => {
              return i === keybind().length - 1 ? k.name : k.name + ' + '
            }) : 'No Keybind Set'
          }
        </Text>

      </div>
      <div
        class={classes.keybindButton + ' ' + (props.disabled ? classes.disabled : '')}
        onClick={() => {
          if (props.disabled) return

          setRecordingState()
        }}
      >
        <Text>{recording() ? 'Stop Recording' : 'Edit Keybind'}</Text>
      </div>
    </div>
  )
}
