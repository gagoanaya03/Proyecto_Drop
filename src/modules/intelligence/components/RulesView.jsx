import React, { useState, useEffect } from 'react';
import { BrainCircuit, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { db } from '../../../database/db';

export function RulesView() {
  const [rules, setRules] = useState([]);
  const [patternInput, setPatternInput] = useState('');
  const [valueInput, setValueInput] = useState('');

  useEffect(() => {
    loadRules();
  }, []);

  async function loadRules() {
    try {
      const allRules = await db.decisionRules.toArray();
      setRules(allRules);
    } catch (_) {}
  }

  async function handleAddRule(e) {
    e.preventDefault();
    if (!patternInput.trim() || !valueInput.trim()) return;

    await db.decisionRules.add({
      ruleType: 'MODEL_PROFILE_MAPPING',
      pattern: patternInput.trim().toUpperCase(),
      resolvedValue: valueInput.trim(),
      createdAt: new Date().toISOString()
    });

    setPatternInput('');
    setValueInput('');
    loadRules();
  }

  async function handleDeleteRule(id) {
    await db.decisionRules.delete(id);
    loadRules();
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-graphite-900 tracking-tight">Memoria de Decisiones y Reglas Aprendidas</h2>
        <p className="text-xs text-neutralText-secondary mt-0.5">
          El sistema aprende de tus correcciones para recordar qué perfiles de tallas y categorías corresponden a cada modelo o código de fábrica.
        </p>
      </div>

      {/* Formulario para agregar regla manual */}
      <form onSubmit={handleAddRule} className="p-4 bg-surface border border-border rounded-xl shadow-xs space-y-3">
        <h3 className="text-xs font-semibold text-graphite-900 uppercase tracking-wider">
          Registrar Nueva Correspondencia
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <Input
            label="Código de Fábrica o Patrón del Modelo"
            placeholder="Ej. FD1412 o AIR JORDAN HIGH KID"
            value={patternInput}
            onChange={(e) => setPatternInput(e.target.value)}
          />
          <Input
            label="Perfil de Talla o Categoría Asociada"
            placeholder="Ej. NINO o HOMBRE"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
          />
        </div>
        <div className="flex justify-end pt-1">
          <Button type="submit" variant="primary" size="sm" icon={Plus}>
            Guardar Regla en Memoria
          </Button>
        </div>
      </form>

      {/* Lista de reglas guardadas */}
      <div className="bg-surface border border-border rounded-xl shadow-xs overflow-hidden">
        <div className="px-5 py-3 border-b border-border bg-surface-subtle flex items-center justify-between text-xs">
          <span className="font-semibold text-graphite-900 uppercase tracking-wider">Reglas Activas en IndexedDB</span>
          <span className="text-neutralText-muted font-mono">{rules.length} registradas</span>
        </div>

        {rules.length === 0 ? (
          <div className="py-12 text-center text-neutralText-muted text-xs">
            <BrainCircuit className="w-8 h-8 mx-auto text-neutralText-muted/40 mb-2" />
            No hay reglas aprendidas todavía. Conforme uses la aplicación, las asociaciones quedarán registradas aquí.
          </div>
        ) : (
          <div className="divide-y divide-border text-xs font-mono">
            {rules.map((rule) => (
              <div key={rule.id} className="px-5 py-3 flex items-center justify-between hover:bg-graphite-50">
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-graphite-900">{rule.pattern}</span>
                  <span className="text-neutralText-muted">&rarr;</span>
                  <span className="text-graphite-800 bg-graphite-100 px-2 py-0.5 rounded text-[11px]">
                    {rule.resolvedValue}
                  </span>
                </div>
                <button
                  onClick={() => handleDeleteRule(rule.id)}
                  className="text-neutralText-muted hover:text-red-600 p-1 rounded transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
