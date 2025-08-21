"use client"

import { useState } from "react"
import { Plus, Trash2, Edit2, Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export interface DiscountRange {
  id: string
  name: string
  percentage: number
  order: number
  validityPeriodDays?: number
}

interface DiscountRangesManagerProps {
  ranges: DiscountRange[]
  onRangesUpdate: (ranges: DiscountRange[]) => void
  level?: number
  categoryId?: string
}

export function DiscountRangesManager({ ranges, onRangesUpdate, level, categoryId }: DiscountRangesManagerProps) {
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [tempRanges, setTempRanges] = useState<DiscountRange[]>(ranges)
  const [newRange, setNewRange] = useState({ name: "", percentage: 0, validityPeriodDays: 30 })

  const handleAddRange = () => {
    if (!newRange.name || newRange.percentage <= 0) return

    const newRangeItem: DiscountRange = {
      id: `range-${Date.now()}`,
      name: newRange.name,
      percentage: newRange.percentage,
      order: tempRanges.length + 1,
      validityPeriodDays: newRange.validityPeriodDays,
    }

    setTempRanges([...tempRanges, newRangeItem])
    setNewRange({ name: "", percentage: 0, validityPeriodDays: 30 })
  }

  const handleDeleteRange = (id: string) => {
    const updatedRanges = tempRanges.filter((range) => range.id !== id)
    const reorderedRanges = updatedRanges.map((range, index) => ({
      ...range,
      order: index + 1,
    }))
    setTempRanges(reorderedRanges)
  }

  const handleEditRange = (id: string, field: "name" | "percentage" | "validityPeriodDays", value: string | number) => {
    setTempRanges(
      tempRanges.map((range) =>
        range.id === id
          ? { ...range, [field]: field === "percentage" || field === "validityPeriodDays" ? Number(value) : value }
          : range,
      ),
    )
  }

  const handleSave = () => {
    onRangesUpdate(tempRanges)
    setOpen(false)
    setEditingId(null)
  }

  const handleCancel = () => {
    setTempRanges(ranges)
    setNewRange({ name: "", percentage: 0, validityPeriodDays: 30 })
    setEditingId(null)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Edit2 className="h-4 w-4 mr-2" />
          Gerenciar Faixas de Desconto
        </Button>
      </DialogTrigger>
      <DialogContent className="min-w-[700px]">
        <DialogHeader>
          <DialogTitle>Gerenciar Faixas de Desconto</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Ranges */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Faixas Atuais</h3>
            <div className="grid gap-3">
              {tempRanges
                .sort((a, b) => a.order - b.order)
                .map((range) => (
                  <Card key={range.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="secondary">Faixa {range.order}</Badge>
                        {editingId === range.id ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={range.name}
                              onChange={(e) => handleEditRange(range.id, "name", e.target.value)}
                              className="w-32"
                              placeholder="Nome da faixa"
                            />
                            <Input
                              type="number"
                              value={range.percentage}
                              onChange={(e) => handleEditRange(range.id, "percentage", e.target.value)}
                              className="w-20"
                              min="0"
                              max="100"
                            />
                            <span className="text-sm text-muted-foreground">%</span>
                            <Input
                              type="number"
                              value={range.validityPeriodDays || 30}
                              onChange={(e) => handleEditRange(range.id, "validityPeriodDays", e.target.value)}
                              className="w-20"
                              min="1"
                            />
                            <span className="text-sm text-muted-foreground">dias</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{range.name}</span>
                            <Badge variant="outline">{range.percentage}%</Badge>
                            <Badge variant="outline" className="text-xs">
                              {range.validityPeriodDays || 30} dias
                            </Badge>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {editingId === range.id ? (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                              <Save className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setTempRanges(ranges)
                                setEditingId(null)
                              }}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => setEditingId(range.id)}>
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteRange(range.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
          </div>

          {/* Add New Range */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Adicionar Nova Faixa</h3>
            <Card className="p-4">
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <Label htmlFor="rangeName" className="text-sm">
                    Nome da Faixa
                  </Label>
                  <Input
                    id="rangeName"
                    value={newRange.name}
                    onChange={(e) => setNewRange((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="ex: Faixa 6"
                  />
                </div>
                <div className="w-32">
                  <Label htmlFor="rangePercentage" className="text-sm">
                    Porcentagem
                  </Label>
                  <div className="flex items-center gap-1">
                    <Input
                      id="rangePercentage"
                      type="number"
                      value={newRange.percentage || ""}
                      onChange={(e) => setNewRange((prev) => ({ ...prev, percentage: Number(e.target.value) }))}
                      placeholder="0"
                      min="0"
                      max="100"
                    />
                    <span className="text-sm text-muted-foreground">%</span>
                  </div>
                </div>
                <div className="w-32">
                  <Label htmlFor="validityPeriod" className="text-sm">
                    Validade (dias)
                  </Label>
                  <Input
                    id="validityPeriod"
                    type="number"
                    value={newRange.validityPeriodDays}
                    onChange={(e) => setNewRange((prev) => ({ ...prev, validityPeriodDays: Number(e.target.value) }))}
                    placeholder="30"
                    min="1"
                  />
                </div>
                <Button onClick={handleAddRange} disabled={!newRange.name || newRange.percentage <= 0} className="mt-6">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Faixa
                </Button>
              </div>
            </Card>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={handleCancel}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Alterações</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
