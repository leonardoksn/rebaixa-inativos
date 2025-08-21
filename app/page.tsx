"use client"

import { useState } from "react"
import { PriceManagementTable } from "@/components/price-management-table"
import { ConfigurationPanel, type ConfigurationSettings } from "@/components/configuration-panel"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Settings } from "lucide-react"

const defaultSettings: ConfigurationSettings = {
  metaEliminationParameter: 45,
  discountRangeMin: 10,
  discountRangeMax: 50,
  lastRangeAction: "create_task",
  level7MarkdownEnabled: true,
  level7MarkdownPercentage: 25,
  discountRulesEnabled: true,
  turnoverThreshold: 30,
}

export default function HomePage() {
  const [settings, setSettings] = useState<ConfigurationSettings>(defaultSettings)
  const [isConfigOpen, setIsConfigOpen] = useState(false)

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Sistema de Gestão de Preços</h1>
            <p className="text-muted-foreground">
              Gerencie preços de itens inativos com verificação de conformidade de regras
            </p>
          </div>
          <Button onClick={() => setIsConfigOpen(true)} className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Configuração
          </Button>
        </div>

        {/* Search Bar */}
        <Card>
          <CardHeader>
            <CardTitle>Pesquisar Itens</CardTitle>
            <CardDescription>Encontre itens ou categorias específicas rapidamente</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Pesquisar por nome do item, categoria ou preço..." className="pl-10" />
            </div>
          </CardContent>
        </Card>

        {/* Configuration Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Configuração Atual</CardTitle>
            <CardDescription>Parâmetros de regras ativas e configurações</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium">Meta de Eliminação:</span>
                <p className="text-muted-foreground">{settings.metaEliminationParameter} dias</p>
              </div>
              <div>
                <span className="font-medium">Faixa de Desconto:</span>
                <p className="text-muted-foreground">
                  {settings.discountRangeMin}% - {settings.discountRangeMax}%
                </p>
              </div>
              <div>
                <span className="font-medium">Status das Regras:</span>
                <p className={settings.discountRulesEnabled ? "text-green-600" : "text-red-600"}>
                  {settings.discountRulesEnabled ? "Ativado" : "Desativado"}
                </p>
              </div>
              <div>
                <span className="font-medium">Markdown Nível 7:</span>
                <p className={settings.level7MarkdownEnabled ? "text-green-600" : "text-red-600"}>
                  {settings.level7MarkdownEnabled ? `${settings.level7MarkdownPercentage}%` : "Desativado"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Price Management Table */}
        <Card>
          <CardHeader>
            <CardTitle>Hierarquia de Categorias</CardTitle>
            <CardDescription>
              Visualização expansível de todos os níveis de categoria com status de conformidade de regras
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PriceManagementTable settings={settings} />
          </CardContent>
        </Card>

        <ConfigurationPanel
          settings={settings}
          onSettingsChange={setSettings}
          isOpen={isConfigOpen}
          onClose={() => setIsConfigOpen(false)}
        />
      </div>
    </div>
  )
}
