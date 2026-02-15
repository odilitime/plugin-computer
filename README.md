# @elizaos/plugin-computer

Desktop automation plugin for elizaos that enables AI agents to control the mouse, keyboard, and screen with workflow support.

## Features

- **Mouse Control**: Move, click, drag, and scroll
- **Keyboard Control**: Type text and press key combinations
- **Screen Capture**: Take screenshots and analyze them with vision AI
- **Workflow Automation**: Execute multi-step automation sequences
- **Modular Architecture**: Pluggable driver system (NutJS, RobotJS, Python)

## Installation

```bash
bun add @elizaos/plugin-computer
```

### System Dependencies

#### Linux (Ubuntu/Debian)

```bash
sudo apt-get install libxtst-dev libpng++-dev
```

#### Linux (Fedora/RHEL)

```bash
sudo dnf install libXtst-devel libpng-devel
```

#### macOS

```bash
# No additional dependencies required
# Grant accessibility permissions when prompted
```

#### Windows

```bash
# No additional dependencies required
# May require Windows Build Tools
npm install --global windows-build-tools
```

## Configuration

Add to your agent's character file:

```json
{
  "plugins": ["@elizaos/plugin-computer"],
  "settings": {
    "COMPUTER_DRIVER": "nutjs"
  }
}
```

## Usage

### Mouse Actions

```
User: Move the mouse to position 500, 300
Agent: Moving mouse to coordinates (500, 300)

User: Click at position 500, 300
Agent: Clicking at coordinates (500, 300)

User: Double click at 500, 300
Agent: Double-clicked left button at position (500, 300)

User: Right click at 500, 300
Agent: Clicked right button at position (500, 300)

User: Drag from 100, 100 to 500, 500
Agent: Dragged from (100, 100) to (500, 500)

User: Scroll down 5 times
Agent: Scrolled down 5 times
```

### Keyboard Actions

```
User: Type "Hello World"
Agent: Typed: Hello World

User: Press Enter
Agent: Pressed enter

User: Press Ctrl+C
Agent: Pressed ctrl+c

User: Press Shift+Tab
Agent: Pressed shift+tab
```

### Screen Actions

```
User: Take a screenshot
Agent: Screenshot captured (1920x1080)

User: What is on the screen?
Agent: Analyzing screen...
[Agent describes what's visible on screen using vision AI]
```

### Workflow Actions

Execute multi-step automation sequences:

```
User: Execute workflow: move to 100,100, click, type "hello", press enter
Agent: Workflow completed successfully. 4/4 steps executed in 1250ms.
```

Or use JSON format:

```json
{
  "id": "example-workflow",
  "name": "Open Browser",
  "steps": [
    {
      "type": "mouse_move",
      "params": { "x": 100, "y": 100 }
    },
    {
      "type": "mouse_click",
      "params": { "x": 100, "y": 100 }
    },
    {
      "type": "keyboard_type",
      "params": { "text": "https://example.com" }
    },
    {
      "type": "keyboard_press",
      "params": { "key": "enter" }
    }
  ]
}
```

## API Reference

### ComputerService

The main service that provides desktop automation capabilities.

```typescript
import { ComputerService } from '@elizaos/plugin-computer';

// Get the service from runtime
const service = runtime.getService<ComputerService>('COMPUTER');

// Mouse operations
await service.mouseMove({ x: 500, y: 300 });
await service.mouseClick({ x: 500, y: 300 }, { button: 'left' });
await service.mouseDrag({ x: 100, y: 100 }, { x: 500, y: 500 });
await service.mouseScroll({ direction: 'down', amount: 3 });
const pos = await service.getMousePosition();

// Keyboard operations
await service.keyboardType('Hello World');
await service.keyboardPress('enter');
await service.keyboardPress('c', { modifiers: ['ctrl'] });

// Screen operations
const screenshot = await service.takeScreenshot();
const size = await service.getScreenSize();

// Workflow operations
const result = await service.executeWorkflow(workflow);
```

### Actions

- `MOUSE_MOVE` - Move mouse cursor
- `MOUSE_CLICK` - Click mouse button
- `MOUSE_DRAG` - Drag mouse
- `MOUSE_SCROLL` - Scroll mouse wheel
- `KEYBOARD_TYPE` - Type text
- `KEYBOARD_PRESS` - Press key combination
- `TAKE_SCREENSHOT` - Capture screen
- `ANALYZE_SCREEN` - Capture and analyze screen with AI
- `EXECUTE_WORKFLOW` - Run automation workflow

### Providers

- `COMPUTER_INFO` - Provides screen size and mouse position

## Security Considerations

**WARNING**: This plugin provides full desktop control and should only be used in isolated, controlled environments such as:

- Dedicated virtual machines
- Sandboxed containers
- Testing environments
- Development machines

**DO NOT** use this plugin on:

- Production systems
- Machines with sensitive data
- Shared environments
- Systems without proper isolation

## Troubleshooting

### Linux: Permission Denied

If you get permission errors on Linux, you may need to add your user to the input group:

```bash
sudo usermod -a -G input $USER
```

Then log out and log back in.

### macOS: Accessibility Permissions

On macOS, you'll need to grant accessibility permissions to your terminal or IDE. Go to:

System Preferences → Security & Privacy → Privacy → Accessibility

### NutJS Installation Issues

If you encounter issues installing `@nut-tree-fork/nut-js`, ensure you have the required build tools:

```bash
# Ubuntu/Debian
sudo apt-get install build-essential

# macOS
xcode-select --install

# Windows
npm install --global windows-build-tools
```

## Future Enhancements

- [ ] RobotJS driver implementation
- [ ] Python bridge driver (pyautogui)
- [ ] OCR text recognition
- [ ] Image template matching
- [ ] Workflow recording/playback
- [ ] Conditional workflow steps
- [ ] Multi-monitor support

## License

MIT

## Contributing

Contributions are welcome! Please ensure all tests pass before submitting a PR.

```bash
bun install
bun run build
bun run test
```

