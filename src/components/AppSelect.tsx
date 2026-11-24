import * as Select from '@radix-ui/react-select'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'

type AppSelectProps = {
  label: string
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}

export default function AppSelect({ label, options, value, onChange }: AppSelectProps) {
  return <Select.Root value={value} onValueChange={onChange}>
    <Select.Trigger className="app-select-trigger" aria-label={label}>
      <Select.Value />
      <Select.Icon asChild><ChevronDown size={16} aria-hidden="true" /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Content className="app-select-content" position="popper" sideOffset={6} collisionPadding={12}>
        <Select.ScrollUpButton className="app-select-scroll"><ChevronUp size={16} /></Select.ScrollUpButton>
        <Select.Viewport className="app-select-options">
          {options.map(option => <Select.Item className="app-select-option" key={option.value} value={option.value}>
            <Select.ItemText>{option.label}</Select.ItemText>
            <Select.ItemIndicator><Check size={16} aria-hidden="true" /></Select.ItemIndicator>
          </Select.Item>)}
        </Select.Viewport>
        <Select.ScrollDownButton className="app-select-scroll"><ChevronDown size={16} /></Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>
  </Select.Root>
}
