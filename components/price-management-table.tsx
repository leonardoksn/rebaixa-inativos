"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight, Package, Tag, AlertTriangle, CheckCircle, ArrowUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { ParameterDialog } from "./parameter-dialog"
import { DiscountRangesManager, type DiscountRange } from "./discount-ranges-manager"
import type { ConfigurationSettings } from "./configuration-panel"

interface CategoryParameters {
  metaEliminationParameter?: number
  discountRangeMin?: number
  discountRangeMax?: number
  lastRangeAction?: "create_task" | "adjust_inventory" | "notify_manager"
  discountRulesEnabled?: boolean
  assignedDiscountRange?: string // Added assigned discount range parameter
}

interface CategoryItem {
  id: string
  name: string
  level: number
  status: "active" | "inactive"
  children?: CategoryItem[]
  parentId?: string
  turnoverDays?: number
  inventoryCount?: number
  daysInLastRange?: number
  parameters?: CategoryParameters
}

const sampleData: CategoryItem[] = [
  {
    id: "1",
    name: "Eletrônicos",
    level: 1,
    status: "inactive",
    parameters: {
      metaEliminationParameter: 60,
      discountRangeMin: 10,
      discountRangeMax: 30,
      lastRangeAction: "create_task",
      discountRulesEnabled: true,
    },
    children: [
      {
        id: "1-1",
        name: "Computadores",
        level: 2,
        status: "inactive",
        parentId: "1",
        parameters: {
          metaEliminationParameter: 45,
        },
        children: [
          {
            id: "1-1-1",
            name: "Laptops",
            level: 3,
            status: "inactive",
            parentId: "1-1",
            children: [
              {
                id: "1-1-1-1",
                name: "Laptops Gamer",
                level: 4,
                status: "inactive",
                parentId: "1-1-1",
                children: [
                  {
                    id: "1-1-1-1-1",
                    name: "Gamer High-End",
                    level: 5,
                    status: "inactive",
                    parentId: "1-1-1-1",
                    children: [
                      {
                        id: "1-1-1-1-1-1",
                        name: "Série RTX 4090",
                        level: 6,
                        status: "inactive",
                        parentId: "1-1-1-1-1",
                        turnoverDays: 60,
                        inventoryCount: 5,
                        daysInLastRange: 30,
                      },
                    ],
                  },
                ],
              },
              {
                id: "1-1-1-2",
                name: "Laptops Corporativos",
                level: 4,
                status: "inactive",
                parentId: "1-1-1",
                turnoverDays: 30,
                inventoryCount: 12,
                daysInLastRange: 0,
              },
            ],
          },
          {
            id: "1-1-2",
            name: "Desktops",
            level: 3,
            status: "inactive",
            parentId: "1-1",
            turnoverDays: 75,
            inventoryCount: 8,
            daysInLastRange: 15,
          },
        ],
      },
      {
        id: "1-2",
        name: "Dispositivos Móveis",
        level: 2,
        status: "inactive",
        parentId: "1",
        children: [
          {
            id: "1-2-1",
            name: "Smartphones",
            level: 3,
            status: "inactive",
            parentId: "1-2",
            turnoverDays: 25,
            inventoryCount: 20,
            daysInLastRange: 0,
          },
        ],
      },
    ],
  },
  {
    id: "2",
    name: "Móveis",
    level: 1,
    status: "inactive",
    parameters: {
      metaEliminationParameter: 90,
      discountRangeMin: 15,
      discountRangeMax: 40,
      lastRangeAction: "adjust_inventory",
      discountRulesEnabled: true,
    },
    children: [
      {
        id: "2-1",
        name: "Móveis de Escritório",
        level: 2,
        status: "inactive",
        parentId: "2",
        children: [
          {
            id: "2-1-1",
            name: "Mesas",
            level: 3,
            status: "inactive",
            parentId: "2-1",
            turnoverDays: 90,
            inventoryCount: 3,
            daysInLastRange: 95,
          },
          {
            id: "2-1-2",
            name: "Cadeiras",
            level: 3,
            status: "inactive",
            parentId: "2-1",
            turnoverDays: 40,
            inventoryCount: 15,
            daysInLastRange: 10,
          },
        ],
      },
    ],
  },
]

const defaultDiscountRanges: DiscountRange[] = [
  { id: "range-1", name: "Faixa 1", percentage: 20, order: 1 },
  { id: "range-2", name: "Faixa 2", percentage: 30, order: 2 },
  { id: "range-3", name: "Faixa 3", percentage: 40, order: 3 },
  { id: "range-4", name: "Faixa 4", percentage: 60, order: 4 },
  { id: "range-5", name: "Faixa 5", percentage: 80, order: 5 },
]

interface TableRowProps {
  item: CategoryItem
  expandedItems: Set<string>
  onToggleExpand: (id: string) => void
  onParameterUpdate: (id: string, parameters: CategoryParameters) => void
  settings: ConfigurationSettings
  allItems: CategoryItem[]
  discountRanges: DiscountRange[] // Added discount ranges prop
  onDiscountRangesUpdate: (ranges: DiscountRange[]) => void // Added discount ranges update handler
}

function getEffectiveParameters(
  item: CategoryItem,
  allItems: CategoryItem[],
  globalSettings: ConfigurationSettings,
): CategoryParameters {
  const findParentChain = (currentItem: CategoryItem): CategoryItem[] => {
    const chain: CategoryItem[] = [currentItem]
    let current = currentItem

    while (current.parentId) {
      const parent = findItemById(allItems, current.parentId)
      if (parent) {
        chain.unshift(parent)
        current = parent
      } else {
        break
      }
    }

    return chain
  }

  const findItemById = (items: CategoryItem[], id: string): CategoryItem | null => {
    for (const item of items) {
      if (item.id === id) return item
      if (item.children) {
        const found = findItemById(item.children, id)
        if (found) return found
      }
    }
    return null
  }

  const parentChain = findParentChain(item)
  const effectiveParams: CategoryParameters = {
    metaEliminationParameter: globalSettings.metaEliminationParameter,
    discountRangeMin: globalSettings.discountRangeMin,
    discountRangeMax: globalSettings.discountRangeMax,
    lastRangeAction: globalSettings.lastRangeAction,
    discountRulesEnabled: globalSettings.discountRulesEnabled,
  }

  // Apply parameters from parent to child, with child overriding parent
  for (const ancestor of parentChain) {
    if (ancestor.parameters) {
      Object.assign(effectiveParams, ancestor.parameters)
    }
  }

  return effectiveParams
}

function TableRow({
  item,
  expandedItems,
  onToggleExpand,
  onParameterUpdate,
  settings,
  allItems,
  discountRanges,
  onDiscountRangesUpdate,
}: TableRowProps) {
  const isExpanded = expandedItems.has(item.id)
  const hasChildren = item.children && item.children.length > 0
  const indentLevel = (item.level - 1) * 24

  const effectiveParameters = getEffectiveParameters(item, allItems, settings)

  const checkRuleCompliance = () => {
    if (!effectiveParameters.discountRulesEnabled || !item.turnoverDays) return null

    const canApplyDiscount = item.turnoverDays >= effectiveParameters.metaEliminationParameter!
    const needsAction = item.daysInLastRange && item.daysInLastRange >= 90

    return {
      canApplyDiscount,
      needsAction,
      status: canApplyDiscount ? "compliant" : "non-compliant",
    }
  }

  const ruleCompliance = checkRuleCompliance()

  const isParameterInherited = (paramKey: keyof CategoryParameters) => {
    return !item.parameters || item.parameters[paramKey] === undefined
  }

  const getLevelIcon = (level: number) => {
    if (level <= 3) return <Tag className="h-4 w-4" />
    if (level <= 5) return <Package className="h-4 w-4" />
    return <Package className="h-4 w-4" />
  }

  return (
    <>
      <tr className="border-b border-border hover:bg-muted/50 transition-colors">
        <td className="py-3 px-4">
          <div className="flex items-center gap-2" style={{ paddingLeft: `${indentLevel}px` }}>
            {hasChildren ? (
              <Button variant="ghost" size="sm" onClick={() => onToggleExpand(item.id)} className="h-6 w-6 p-0">
                {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </Button>
            ) : (
              <div className="w-6" />
            )}
            <div className="flex items-center gap-2">
              {getLevelIcon(item.level)}
              <span className="font-medium">{item.name}</span>
            </div>
          </div>
        </td>
        <td className="py-3 px-4 text-center">
          <Badge variant="outline" className="text-xs">
            Nível {item.level}
          </Badge>
        </td>
        <td className="py-3 px-4">
          <Badge
            variant={item.status === "active" ? "default" : "secondary"}
            className={cn(item.status === "inactive" && "bg-accent/10 text-accent border-accent/20")}
          >
            {item.status === "active" ? "Ativo" : "Inativo"}
          </Badge>
        </td>
        <td className="py-3 px-4 text-center">
          {item.turnoverDays ? (
            <span className="text-sm">{item.turnoverDays} dias</span>
          ) : (
            <span className="text-muted-foreground text-sm">-</span>
          )}
        </td>
        <td className="py-3 px-4 text-center">
          {ruleCompliance ? (
            <div className="flex items-center justify-center gap-1">
              {ruleCompliance.status === "compliant" ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
              )}
              <Badge
                variant={ruleCompliance.status === "compliant" ? "default" : "secondary"}
                className={cn(
                  "text-xs",
                  ruleCompliance.status === "compliant" && "bg-green-100 text-green-800 border-green-200",
                  ruleCompliance.status === "non-compliant" && "bg-yellow-100 text-yellow-800 border-yellow-200",
                )}
              >
                {ruleCompliance.status === "compliant" ? "Pode Descontar" : "Sem Desconto"}
              </Badge>
              {ruleCompliance.needsAction && (
                <Badge variant="destructive" className="text-xs ml-1">
                  Ação Necessária
                </Badge>
              )}
            </div>
          ) : (
            <span className="text-muted-foreground text-sm">-</span>
          )}
        </td>
        <td className="py-3 px-4">
          <div className="flex items-center gap-2">
            <ParameterDialog
              item={item}
              effectiveParameters={effectiveParameters}
              onParameterUpdate={onParameterUpdate}
              allItems={allItems}
              discountRanges={discountRanges}
              onDiscountRangesUpdate={onDiscountRangesUpdate}
            />
            <div className="text-xs text-muted-foreground space-y-1">
              <div className="flex items-center gap-1">
                {isParameterInherited("metaEliminationParameter") && <ArrowUp className="h-3 w-3" />}
                <span>Elim: {effectiveParameters.metaEliminationParameter}d</span>
              </div>
              <div className="flex items-center gap-1">
                {isParameterInherited("discountRangeMin") && <ArrowUp className="h-3 w-3" />}
                <span>
                  Faixa: {effectiveParameters.discountRangeMin}%-{effectiveParameters.discountRangeMax}%
                </span>
              </div>
              {effectiveParameters.assignedDiscountRange && (
                <div className="flex items-center gap-1">
                  {isParameterInherited("assignedDiscountRange") && <ArrowUp className="h-3 w-3" />}
                  <span>
                    Atribuída: {discountRanges.find((r) => r.id === effectiveParameters.assignedDiscountRange)?.name}
                  </span>
                </div>
              )}
            </div>
          </div>
        </td>
      </tr>
      {hasChildren &&
        isExpanded &&
        item.children?.map((child) => (
          <TableRow
            key={child.id}
            item={child}
            expandedItems={expandedItems}
            onToggleExpand={onToggleExpand}
            onParameterUpdate={onParameterUpdate}
            settings={settings}
            allItems={allItems}
            discountRanges={discountRanges}
            onDiscountRangesUpdate={onDiscountRangesUpdate}
          />
        ))}
    </>
  )
}

interface PriceManagementTableProps {
  settings: ConfigurationSettings
}

export function PriceManagementTable({ settings }: PriceManagementTableProps) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set())
  const [data, setData] = useState<CategoryItem[]>(sampleData)
  const [discountRanges, setDiscountRanges] = useState<DiscountRange[]>(defaultDiscountRanges)

  const toggleExpand = (id: string) => {
    const newExpanded = new Set(expandedItems)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedItems(newExpanded)
  }

  const updateParameters = (id: string, parameters: CategoryParameters) => {
    const updateItemParameters = (items: CategoryItem[]): CategoryItem[] => {
      return items.map((item) => {
        if (item.id === id) {
          return { ...item, parameters: { ...item.parameters, ...parameters } }
        }
        if (item.children) {
          return { ...item, children: updateItemParameters(item.children) }
        }
        return item
      })
    }
    setData(updateItemParameters(data))
  }

  const getAllItems = (items: CategoryItem[]): CategoryItem[] => {
    const allItems: CategoryItem[] = []
    const traverse = (itemList: CategoryItem[]) => {
      itemList.forEach((item) => {
        allItems.push(item)
        if (item.children) {
          traverse(item.children)
        }
      })
    }
    traverse(items)
    return allItems
  }

  const allItems = getAllItems(data)

  const expandAll = () => {
    const getAllIds = (items: CategoryItem[]): string[] => {
      const ids: string[] = []
      items.forEach((item) => {
        if (item.children && item.children.length > 0) {
          ids.push(item.id)
          ids.push(...getAllIds(item.children))
        }
      })
      return ids
    }
    setExpandedItems(new Set(getAllIds(data)))
  }

  const collapseAll = () => {
    setExpandedItems(new Set())
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={expandAll}>
          Expandir Tudo
        </Button>
        <Button variant="outline" size="sm" onClick={collapseAll}>
          Recolher Tudo
        </Button>
        <DiscountRangesManager ranges={discountRanges} onRangesUpdate={setDiscountRanges} />
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-muted">
              <tr>
                <th className="py-3 px-4 text-left font-semibold">Nome da Categoria / Item</th>
                <th className="py-3 px-4 text-center font-semibold">Nível</th>
                <th className="py-3 px-4 text-left font-semibold">Status</th>
                <th className="py-3 px-4 text-center font-semibold">Rotatividade</th>
                <th className="py-3 px-4 text-center font-semibold">Conformidade de Regras</th>
                <th className="py-3 px-4 text-left font-semibold">Parâmetros</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <TableRow
                  key={item.id}
                  item={item}
                  expandedItems={expandedItems}
                  onToggleExpand={toggleExpand}
                  onParameterUpdate={updateParameters}
                  settings={settings}
                  allItems={allItems}
                  discountRanges={discountRanges}
                  onDiscountRangesUpdate={setDiscountRanges}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
