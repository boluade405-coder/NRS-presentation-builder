import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Zap } from 'lucide-react';
import { savePresentationFlow, type FlowVisibility } from '@/data/presentationFlows';

export default function CreateFlowPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [steps, setSteps] = useState<string[]>(['']);
  const [visibility, setVisibility] = useState<FlowVisibility>('Private');
  const [error, setError] = useState('');

  const updateStep = (index: number, value: string) => {
    setSteps(current => current.map((step, stepIndex) => stepIndex === index ? value : step));
  };

  const removeStep = (index: number) => {
    setSteps(current => current.filter((_, stepIndex) => stepIndex !== index));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const flowSteps = steps.map(step => step.trim()).filter(Boolean);

    if (!trimmedName) {
      setError('Enter a name for this flow.');
      return;
    }

    if (flowSteps.length === 0) {
      setError('Add at least one step to this flow.');
      return;
    }

    try {
      savePresentationFlow({
        id: crypto.randomUUID(),
        name: trimmedName,
        description: description.trim(),
        steps: flowSteps,
        visibility,
        createdAt: new Date().toISOString(),
      });
      navigate('/tools');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'The flow could not be saved.');
    }
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-white text-gray-900" style={{ fontFamily: 'DM Sans, sans-serif' }}>
      <header className="flex shrink-0 items-center border-b border-gray-200 px-6 py-3">
        <button
          type="button"
          onClick={() => navigate('/tools')}
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <ArrowLeft size={16} />
          Back to Flows
        </button>
      </header>

      <main className="mx-auto w-full max-w-3xl px-6 py-10">
        <div className="mb-7">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#B91C1C]">
            <Zap size={19} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Create a reusable flow
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Define the steps NRS AI should follow for a repeatable presentation workflow.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <label htmlFor="flow-name" className="block text-sm font-semibold text-gray-800">
              Flow name
            </label>
            <input
              id="flow-name"
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="e.g. Monthly revenue briefing"
              maxLength={80}
              required
              className="mt-2 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#B91C1C] focus:ring-2 focus:ring-red-100"
            />

            <label htmlFor="flow-description" className="mt-5 block text-sm font-semibold text-gray-800">
              Description <span className="font-normal text-gray-400">(optional)</span>
            </label>
            <textarea
              id="flow-description"
              value={description}
              onChange={event => setDescription(event.target.value)}
              placeholder="What should this workflow help you create?"
              rows={3}
              maxLength={500}
              className="mt-2 w-full resize-y rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#B91C1C] focus:ring-2 focus:ring-red-100"
            />
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-gray-800">Workflow steps</h2>
                <p className="mt-1 text-xs text-gray-500">Add each task in the order it should happen.</p>
              </div>
              <button
                type="button"
                onClick={() => setSteps(current => [...current, ''])}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                <Plus size={14} />
                Add step
              </button>
            </div>

            <ol className="mt-5 space-y-3">
              {steps.map((step, index) => (
                <li key={index} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                    {index + 1}
                  </span>
                  <input
                    value={step}
                    onChange={event => updateStep(index, event.target.value)}
                    aria-label={`Workflow step ${index + 1}`}
                    placeholder="Describe this step"
                    maxLength={160}
                    className="min-w-0 flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-[#B91C1C] focus:ring-2 focus:ring-red-100"
                  />
                  <button
                    type="button"
                    onClick={() => removeStep(index)}
                    aria-label={`Remove step ${index + 1}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <label htmlFor="flow-visibility" className="block text-sm font-semibold text-gray-800">
              Visibility
            </label>
            <select
              id="flow-visibility"
              value={visibility}
              onChange={event => {
                if (event.target.value === 'Private' || event.target.value === 'Shared') {
                  setVisibility(event.target.value);
                }
              }}
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none focus:border-[#B91C1C] focus:ring-2 focus:ring-red-100"
            >
              <option value="Private">Private</option>
              <option value="Shared">Shared</option>
            </select>
            <p className="mt-2 text-xs text-gray-400">Flows are saved in this browser’s library.</p>
          </section>

          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/tools')}
              className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#B91C1C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#991B1B]"
            >
              <Plus size={15} />
              Create Flow
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
