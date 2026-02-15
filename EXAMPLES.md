# Computer Control Plugin - Usage Examples

## Basic Mouse Control

```
User: Move the mouse to position 500, 300
Agent: Moving mouse to coordinates (500, 300)

User: Click at position 500, 300
Agent: Clicking at coordinates (500, 300)

User: Double click at 800, 400
Agent: Double-clicked left button at position (800, 400)

User: Right click at 500, 300
Agent: Clicked right button at position (500, 300)

User: Drag from 100, 100 to 500, 500
Agent: Dragged from (100, 100) to (500, 500)

User: Scroll down 5 times
Agent: Scrolled down 5 times
```

## Keyboard Control

```
User: Type "Hello World"
Agent: Typed: Hello World

User: Press Enter
Agent: Pressed enter

User: Press Ctrl+C
Agent: Pressed ctrl+c

User: Press Shift+Tab
Agent: Pressed shift+tab

User: Press Alt+F4
Agent: Pressed alt+f4
```

## Screen Capture

```
User: Take a screenshot
Agent: Screenshot captured (1920x1080)
[Screenshot attached to conversation]

User: What is on the screen?
Agent: Analyzing screen...
[Agent uses vision AI to describe screen contents]
```

## Workflow Automation

### Natural Language Workflow

```
User: Execute workflow: move to 100,100, click, type "hello world", press enter
Agent: Workflow completed successfully. 4/4 steps executed in 1250ms.
```

### JSON Workflow

```
User: Execute this workflow:
{
  "name": "Open Browser and Search",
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
      "type": "wait",
      "params": { "duration": 1000 }
    },
    {
      "type": "keyboard_type",
      "params": { "text": "https://example.com" }
    },
    {
      "type": "keyboard_press",
      "params": { "key": "enter" }
    },
    {
      "type": "wait",
      "params": { "duration": 2000 }
    },
    {
      "type": "screenshot",
      "params": {}
    }
  ]
}

Agent: Workflow completed successfully. 7/7 steps executed in 4523ms.
[Screenshot attached]
```

## Complex Automation Examples

### Example 1: Open Application and Navigate

```
User: Execute workflow:
move to 50, 50
click
wait 500
type "notepad"
press enter
wait 1000
type "This is automated text"
screenshot

Agent: Workflow completed successfully. 8/8 steps executed in 3200ms.
```

### Example 2: Form Filling

```json
{
  "name": "Fill Form",
  "steps": [
    { "type": "mouse_click", "params": { "x": 300, "y": 200 } },
    { "type": "keyboard_type", "params": { "text": "John Doe" } },
    { "type": "keyboard_press", "params": { "key": "tab" } },
    { "type": "keyboard_type", "params": { "text": "john@example.com" } },
    { "type": "keyboard_press", "params": { "key": "tab" } },
    { "type": "keyboard_type", "params": { "text": "555-1234" } },
    { "type": "mouse_click", "params": { "x": 400, "y": 500 } },
    { "type": "screenshot", "params": {} }
  ]
}
```

### Example 3: Repetitive Task with Loop

```json
{
  "name": "Click Multiple Times",
  "loop": true,
  "loopCount": 5,
  "steps": [
    { "type": "mouse_click", "params": { "x": 500, "y": 300 } },
    { "type": "wait", "params": { "duration": 500 } }
  ]
}
```

### Example 4: Screenshot Analysis Loop

```
User: Take a screenshot and tell me what's on the screen
Agent: Analyzing screen...

The screen shows a web browser with a search engine homepage. There's a search bar in the center, and several navigation links at the top including "Images", "Videos", and "News". The browser appears to be displaying Google's homepage.

[Screenshot attached]
```

## Programmatic Usage

### Using the Service Directly

```typescript
import { ComputerService } from '@elizaos/plugin-computer';

// In an action or evaluator
const service = runtime.getService<ComputerService>('COMPUTER');

// Automate a task
await service.mouseMove({ x: 100, y: 100 });
await service.mouseClick({ x: 100, y: 100 });
await service.keyboardType('automated text');
await service.keyboardPress('enter');

// Capture result
const screenshot = await service.takeScreenshot();
```

### Creating Custom Workflows

```typescript
import { Workflow, WorkflowStepType } from '@elizaos/plugin-computer';

const customWorkflow: Workflow = {
  id: 'custom-task',
  name: 'Custom Automation Task',
  description: 'Performs a specific automation sequence',
  steps: [
    {
      type: WorkflowStepType.MOUSE_MOVE,
      params: { x: 100, y: 100 },
      description: 'Move to start button'
    },
    {
      type: WorkflowStepType.MOUSE_CLICK,
      params: { x: 100, y: 100 },
      description: 'Click start button'
    },
    {
      type: WorkflowStepType.WAIT,
      params: { duration: 1000 },
      description: 'Wait for menu'
    },
    {
      type: WorkflowStepType.KEYBOARD_TYPE,
      params: { text: 'calculator' },
      description: 'Search for calculator'
    },
    {
      type: WorkflowStepType.KEYBOARD_PRESS,
      params: { key: 'enter' },
      description: 'Open calculator'
    },
    {
      type: WorkflowStepType.SCREENSHOT,
      params: {},
      description: 'Capture result'
    }
  ]
};

const result = await service.executeWorkflow(customWorkflow);
console.log(`Workflow ${result.success ? 'succeeded' : 'failed'}`);
```

## Tips and Best Practices

1. **Add Waits**: Always add wait steps between actions to allow UI to respond
2. **Use Screenshots**: Capture screenshots at key points for debugging
3. **Test Coordinates**: Use `getMousePosition()` to find exact coordinates
4. **Error Handling**: Workflows stop on first error - design accordingly
5. **Vision AI**: Use `ANALYZE_SCREEN` to verify state before continuing

## Common Patterns

### Pattern: Click and Type

```
move to X, Y
click
wait 200
type "text"
```

### Pattern: Navigate Menu

```
click at menu position
wait 300
press down arrow
press down arrow
press enter
```

### Pattern: Copy-Paste

```
press ctrl+a
press ctrl+c
click at destination
press ctrl+v
```

### Pattern: Screenshot Before/After

```
screenshot
[perform actions]
screenshot
```

## Troubleshooting

### Mouse Not Moving
- Check screen coordinates are within bounds
- Use `getScreenSize()` to verify resolution
- Add duration to mouseMove for slower movement

### Keyboard Not Typing
- Ensure target application has focus
- Add click before typing to focus element
- Use wait after click to ensure focus

### Screenshots Empty
- Check if display is accessible
- Verify graphics drivers are installed
- Try capturing a specific region first

### Workflow Fails Midway
- Add more wait steps between actions
- Check coordinates are correct for your resolution
- Use screenshot steps to debug state




