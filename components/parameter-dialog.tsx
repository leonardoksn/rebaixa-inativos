"use client"

import { useState } from "react"
import { ArrowUp, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { DiscountRangesManager, type DiscountRange } from "./discount-ranges-manager"

interface CategoryParameters {
  metaEliminationParameter?: number
  discountRangeMin?: number
  discountRangeMax?: number
  lastRangeAction?: "create_task" | "adjust_inventory" | "notify_manager"
  discountRulesEnabled?: boolean
  assignedDiscountRange?: string
  startDiscountRange?: string
  endDiscountRange?: string
  numberOfRangesToPass?: number
}

interface CategoryItem {
  id: string
  name: string
  level: number
  parameters?: CategoryParameters
  parentId?: string
}

interface ParameterDialogProps {
  item: CategoryItem
  effectiveParameters: CategoryParameters
  onParameterUpdate: (id: string, parameters: CategoryParameters) => void
  allItems: CategoryItem[]
  discountRanges?: DiscountRange[] // Made optional with default
  onDiscountRangesUpdate?: (ranges: DiscountRange[]) => void // Made optional
}

export function ParameterDialog({
  item,
  effectiveParameters,
  onParameterUpdate,
  allItems,
  discountRanges = [], // Provide default empty array
  onDiscountRangesUpdate = () => {}, // Provide default no-op function
}: ParameterDialogProps) {
  const [open, setOpen] = useState(false)
  const [tempParameters, setTempParameters] = useState<CategoryParameters>(item.parameters || {})

  const isParameterInherited = (paramKey: keyof CategoryParameters) => {
    return !item.parameters || item.parameters[paramKey] === undefined
  }

  const getInheritanceSource = (paramKey: keyof CategoryParameters): string => {
    if (!isParameterInherited(paramKey)) return "Direto"

    const findParent = (parentId: string): CategoryItem | null => {
      const findInItems = (items: CategoryItem[]): CategoryItem | null => {
        for (const searchItem of items) {
          if (searchItem.id === parentId) return searchItem
          if (searchItem.children) {
            const found = findInItems(searchItem.children)
            if (found) return found
          }
        }
        return null
      }
      return findInItems(allItems)
    }

    let currentParentId = item.parentId
    while (currentParentId) {
      const parent = findParent(currentParentId)
      if (parent?.parameters?.[paramKey] !== undefined) {
        return `Nível ${parent.level} (${parent.name})`
      }
      currentParentId = parent?.parentId
    }

    return "Configurações Globais"
  }

  const handleSave = () => {
    onParameterUpdate(item.id, tempParameters)
    setOpen(false)
  }

  const handleReset = (paramKey: keyof CategoryParameters) => {
    const newParams = { ...tempParameters }
    delete newParams[paramKey]
    setTempParameters(newParams)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs"
          onClick={() => setTempParameters(item.parameters || {})}
        >
          <Settings className="h-3 w-3 mr-1" />
          Configurar
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Configurar Parâmetros - {item.name}
            <Badge variant="outline" className="text-xs">
              Nível {item.level}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Discount Ranges Management Section */}
          {onDiscountRangesUpdate !== (() => {}) && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Faixas de Desconto</h3>
                <DiscountRangesManager
  ranges={discountRanges}
  onRangesUpdate={onDiscountRangesUpdate}
  level={item.level}
  categoryId={item.id}
/>
              </div>

              {/* Range Progression Configuration Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Start Discount Range */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="startRange">Faixa Inicial</Label>
                    {isParameterInherited("startDiscountRange") && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ArrowUp className="h-3 w-3" />
                        Herdado
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      value={tempParameters.startDiscountRange || ""}
                      onValueChange={(value) => setTempParameters((prev) => ({ ...prev, startDiscountRange: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Faixa inicial" />
                      </SelectTrigger>
                      <SelectContent>
                        {discountRanges
                          .sort((a, b) => a.order - b.order)
                          .map((range) => (
                            <SelectItem key={range.id} value={range.id}>
                              {range.name} ({range.percentage}%)
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {!isParameterInherited("startDiscountRange") && (
                      <Button variant="outline" size="sm" onClick={() => handleReset("startDiscountRange")}>
                        Resetar
                      </Button>
                    )}
                  </div>
                </div>

                {/* End Discount Range */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="endRange">Faixa Final</Label>
                    {isParameterInherited("endDiscountRange") && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ArrowUp className="h-3 w-3" />
                        Herdado
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      value={tempParameters.endDiscountRange || ""}
                      onValueChange={(value) => setTempParameters((prev) => ({ ...prev, endDiscountRange: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Faixa final" />
                      </SelectTrigger>
                      <SelectContent>
                        {discountRanges
                          .sort((a, b) => a.order - b.order)
                          .map((range) => (
                            <SelectItem key={range.id} value={range.id}>
                              {range.name} ({range.percentage}%)
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {!isParameterInherited("endDiscountRange") && (
                      <Button variant="outline" size="sm" onClick={() => handleReset("endDiscountRange")}>
                        Resetar
                      </Button>
                    )}
                  </div>
                </div>

                {/* Number of Ranges to Pass */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="numberOfRanges">Número</Label>
                    {isParameterInherited("numberOfRangesToPass") && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ArrowUp className="h-3 w-3" />
                        Herdado
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      id="numberOfRanges"
                      type="number"
                      value={tempParameters.numberOfRangesToPass || ""}
                      onChange={(e) =>
                        setTempParameters((prev) => ({
                          ...prev,
                          numberOfRangesToPass: e.target.value ? Number(e.target.value) : undefined,
                        }))
                      }
                      placeholder={`${effectiveParameters.numberOfRangesToPass || "Auto"}`}
                      min="1"
                      max={discountRanges.length}
                    />
                    {!isParameterInherited("numberOfRangesToPass") && (
                      <Button variant="outline" size="sm" onClick={() => handleReset("numberOfRangesToPass")}>
                        Resetar
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">Quantas faixas a categoria passará durante o processo</p>
                </div>
              </div>

              {/* Progression Summary */}
              {(tempParameters.startDiscountRange || tempParameters.endDiscountRange) && (
                <div className="p-3 bg-muted rounded-lg">
                  <h4 className="text-sm font-medium mb-2">Resumo da Progressão:</h4>
                  <div className="text-sm text-muted-foreground">
                    {tempParameters.startDiscountRange && (
                      <p>
                        Início: {discountRanges.find((r) => r.id === tempParameters.startDiscountRange)?.name} (
                        {discountRanges.find((r) => r.id === tempParameters.startDiscountRange)?.percentage}%)
                      </p>
                    )}
                    {tempParameters.endDiscountRange && (
                      <p>
                        Fim: {discountRanges.find((r) => r.id === tempParameters.endDiscountRange)?.name} (
                        {discountRanges.find((r) => r.id === tempParameters.endDiscountRange)?.percentage}%)
                      </p>
                    )}
                    {tempParameters.numberOfRangesToPass && (
                      <p>Passará por {tempParameters.numberOfRangesToPass} faixas no total</p>
                    )}
                  </div>
                </div>
              )}

              {/* Assigned Discount Range */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="assignedRange">Faixa de Desconto Atual</Label>
                  {isParameterInherited("assignedDiscountRange") && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <ArrowUp className="h-3 w-3" />
                      Herdado de {getInheritanceSource("assignedDiscountRange")}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={tempParameters.assignedDiscountRange || ""}
                    onValueChange={(value) => setTempParameters((prev) => ({ ...prev, assignedDiscountRange: value }))}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Selecionar faixa de desconto atual" />
                    </SelectTrigger>
                    <SelectContent>
                      {discountRanges
                        .sort((a, b) => a.order - b.order)
                        .map((range) => (
                          <SelectItem key={range.id} value={range.id}>
                            {range.name} ({range.percentage}%) - {range.validityPeriodDays || 30} dias
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {!isParameterInherited("assignedDiscountRange") && (
                    <Button variant="outline" size="sm" onClick={() => handleReset("assignedDiscountRange")}>
                      Resetar para Herdar
                    </Button>
                  )}
                </div>
                {effectiveParameters.assignedDiscountRange && (
                  <p className="text-xs text-muted-foreground">
                    Faixa efetiva atual:{" "}
                    {discountRanges.find((r) => r.id === effectiveParameters.assignedDiscountRange)?.name} (
                    {discountRanges.find((r) => r.id === effectiveParameters.assignedDiscountRange)?.percentage}%) -
                    Válida por{" "}
                    {discountRanges.find((r) => r.id === effectiveParameters.assignedDiscountRange)
                      ?.validityPeriodDays || 30}{" "}
                    dias
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Meta Elimination Parameter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="elimination">Parâmetro Meta de Eliminação (dias)</Label>
              {isParameterInherited("metaEliminationParameter") && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <ArrowUp className="h-3 w-3" />
                  Herdado de {getInheritanceSource("metaEliminationParameter")}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Input
                id="elimination"
                type="number"
                value={tempParameters.metaEliminationParameter || ""}
                onChange={(e) =>
                  setTempParameters((prev) => ({
                    ...prev,
                    metaEliminationParameter: e.target.value ? Number(e.target.value) : undefined,
                  }))
                }
                placeholder={`${effectiveParameters.metaEliminationParameter} (herdado)`}
                className="flex-1"
              />
              {!isParameterInherited("metaEliminationParameter") && (
                <Button variant="outline" size="sm" onClick={() => handleReset("metaEliminationParameter")}>
                  Resetar para Herdar
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Valor efetivo atual: {effectiveParameters.metaEliminationParameter} dias
            </p>
          </div>

          {/* Last Range Action */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="lastRangeAction">Ação da Última Faixa (90+ dias)</Label>
              {isParameterInherited("lastRangeAction") && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <ArrowUp className="h-3 w-3" />
                  Herdado de {getInheritanceSource("lastRangeAction")}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={tempParameters.lastRangeAction || ""}
                onValueChange={(value: "create_task" | "adjust_inventory" | "notify_manager") =>
                  setTempParameters((prev) => ({ ...prev, lastRangeAction: value }))
                }
              >
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder={`${effectiveParameters.lastRangeAction?.replace("_", " ")} (herdado)`} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="create_task">Criar Tarefa</SelectItem>
                  <SelectItem value="adjust_inventory">Ajustar Estoque</SelectItem>
                  <SelectItem value="notify_manager">Notificar Gerente</SelectItem>
                </SelectContent>
              </Select>
              {!isParameterInherited("lastRangeAction") && (
                <Button variant="outline" size="sm" onClick={() => handleReset("lastRangeAction")}>
                  Resetar para Herdar
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Ação efetiva atual: {effectiveParameters.lastRangeAction?.replace("_", " ")}
            </p>
          </div>

          {/* Discount Rules Enabled */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="discountRules">Habilitar Regras de Desconto</Label>
              {isParameterInherited("discountRulesEnabled") && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <ArrowUp className="h-3 w-3" />
                  Herdado de {getInheritanceSource("discountRulesEnabled")}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Switch
                id="discountRules"
                checked={tempParameters.discountRulesEnabled ?? effectiveParameters.discountRulesEnabled}
                onCheckedChange={(checked) => setTempParameters((prev) => ({ ...prev, discountRulesEnabled: checked }))}
              />
              <span className="text-sm">
                {(tempParameters.discountRulesEnabled ?? effectiveParameters.discountRulesEnabled)
                  ? "Habilitado"
                  : "Desabilitado"}
              </span>
              {!isParameterInherited("discountRulesEnabled") && (
                <Button variant="outline" size="sm" onClick={() => handleReset("discountRulesEnabled")}>
                  Resetar para Herdar
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Configuração efetiva atual: {effectiveParameters.discountRulesEnabled ? "Habilitado" : "Desabilitado"}
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Parâmetros</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
