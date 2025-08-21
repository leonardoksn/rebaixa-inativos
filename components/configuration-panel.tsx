"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Settings, Save } from "lucide-react"

export interface ConfigurationSettings {
  metaEliminationParameter: number
  discountRangeMin: number
  discountRangeMax: number
  lastRangeAction: "create_task" | "adjust_inventory" | "remove_item"
  level7MarkdownEnabled: boolean
  level7MarkdownPercentage: number
  discountRulesEnabled: boolean
  turnoverThreshold: number
}

interface ConfigurationPanelProps {
  settings: ConfigurationSettings
  onSettingsChange: (settings: ConfigurationSettings) => void
  isOpen: boolean
  onClose: () => void
}

export function ConfigurationPanel({ settings, onSettingsChange, isOpen, onClose }: ConfigurationPanelProps) {
  const [localSettings, setLocalSettings] = useState<ConfigurationSettings>(settings)

  const handleSave = () => {
    onSettingsChange(localSettings)
    onClose()
  }

  const updateSetting = <K extends keyof ConfigurationSettings>(key: K, value: ConfigurationSettings[K]) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configuration Settings
          </CardTitle>
          <CardDescription>Configure parameters for price reduction rules and item management</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Main Parameters */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Main Parameters</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="metaElimination">Meta Elimination Parameter (days)</Label>
                <Input
                  id="metaElimination"
                  type="number"
                  value={localSettings.metaEliminationParameter}
                  onChange={(e) => updateSetting("metaEliminationParameter", Number(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="turnoverThreshold">Turnover Threshold (days)</Label>
                <Input
                  id="turnoverThreshold"
                  type="number"
                  value={localSettings.turnoverThreshold}
                  onChange={(e) => updateSetting("turnoverThreshold", Number(e.target.value))}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="discountRules"
                checked={localSettings.discountRulesEnabled}
                onCheckedChange={(checked) => updateSetting("discountRulesEnabled", checked)}
              />
              <Label htmlFor="discountRules">Enable Discount Rules</Label>
            </div>
          </div>

          {/* Discount Range Parameters */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Discount Range Parameters</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="discountMin">Minimum Discount (%)</Label>
                <Input
                  id="discountMin"
                  type="number"
                  min="0"
                  max="100"
                  value={localSettings.discountRangeMin}
                  onChange={(e) => updateSetting("discountRangeMin", Number(e.target.value))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discountMax">Maximum Discount (%)</Label>
                <Input
                  id="discountMax"
                  type="number"
                  min="0"
                  max="100"
                  value={localSettings.discountRangeMax}
                  onChange={(e) => updateSetting("discountRangeMax", Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* Last Range Action */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Last Range Action (90+ days)</h3>

            <div className="space-y-2">
              <Label htmlFor="lastRangeAction">Action when item is in last range for 90+ days</Label>
              <Select
                value={localSettings.lastRangeAction}
                onValueChange={(value: "create_task" | "adjust_inventory" | "remove_item") =>
                  updateSetting("lastRangeAction", value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="create_task">Create Task</SelectItem>
                  <SelectItem value="adjust_inventory">Adjust Inventory</SelectItem>
                  <SelectItem value="remove_item">Remove Item</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Level 7 Markdown Parameters */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Level 7 Markdown Parameters</h3>

            <div className="flex items-center space-x-2">
              <Switch
                id="level7Markdown"
                checked={localSettings.level7MarkdownEnabled}
                onCheckedChange={(checked) => updateSetting("level7MarkdownEnabled", checked)}
              />
              <Label htmlFor="level7Markdown">Enable Level 7 Markdown</Label>
            </div>

            {localSettings.level7MarkdownEnabled && (
              <div className="space-y-2">
                <Label htmlFor="markdownPercentage">Markdown Percentage (%)</Label>
                <Input
                  id="markdownPercentage"
                  type="number"
                  min="0"
                  max="100"
                  value={localSettings.level7MarkdownPercentage}
                  onChange={(e) => updateSetting("level7MarkdownPercentage", Number(e.target.value))}
                />
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} className="flex items-center gap-2">
              <Save className="h-4 w-4" />
              Save Settings
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
