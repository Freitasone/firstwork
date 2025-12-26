
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ClipboardCheck, 
  FileText, 
  Settings, 
  Plus, 
  ChevronRight, 
  CheckCircle2, 
  AlertTriangle,
  Activity,
  Calendar,
  Camera,
  Search,
  ArrowLeft,
  Loader2,
  Sparkles,
  CheckCircle
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { ViewState, Checklist, Inspection, ActionPlan, Answer } from './types';
import * as gemini from './services/geminiService';

// Initial Data
const INITIAL_CHECKLISTS: Checklist[] = [
  {
    id: 'c1',
    title: 'Daily Safety Inspection',
    category: 'Safety',
    createdAt: Date.now(),
    questions: [
      { id: 'q1', text: 'Fire extinguishers are pressurized and accessible?', type: 'binary', required: true },
      { id: 'q2', text: 'Floor is free of slips and trip hazards?', type: 'binary', required: true },
      { id: 'q3', text: 'Staff are wearing required PPE?', type: 'binary', required: true },
      { id: 'q4', text: 'Overall workplace cleanliness level (1-5)', type: 'scale', required: false }
    ]
  },
  {
    id: 'c2',
    title: 'Kitchen Hygiene Audit',
    category: 'Food Safety',
    createdAt: Date.now(),
    questions: [
      { id: 'k1', text: 'Storage temperatures are within safe limits?', type: 'binary', required: true },
      { id: 'k2', text: 'Surface swabs completed today?', type: 'binary', required: true },
      { id: 'k3', text: 'Inventory rotation (FIFO) observed?', type: 'binary', required: true }
    ]
  }
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [checklists, setChecklists] = useState<Checklist[]>(INITIAL_CHECKLISTS);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [actionPlans, setActionPlans] = useState<ActionPlan[]>([]);
  const [activeChecklist, setActiveChecklist] = useState<Checklist | null>(null);
  const [currentInspection, setCurrentInspection] = useState<Partial<Inspection>>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [aiInsights, setAiInsights] = useState<{insight: string, impact: string}[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Generate some mock history if empty
    if (inspections.length === 0) {
      const mock: Inspection[] = [
        { id: 'i1', checklistId: 'c1', checklistTitle: 'Daily Safety', date: Date.now() - 86400000 * 2, answers: [], status: 'completed', complianceScore: 85 },
        { id: 'i2', checklistId: 'c1', checklistTitle: 'Daily Safety', date: Date.now() - 86400000 * 1, answers: [], status: 'completed', complianceScore: 92 },
        { id: 'i3', checklistId: 'c2', checklistTitle: 'Kitchen Hygiene', date: Date.now() - 3600000, answers: [], status: 'completed', complianceScore: 100 }
      ];
      setInspections(mock);
    }
  }, []);

  const handleStartInspection = (checklist: Checklist) => {
    setActiveChecklist(checklist);
    setCurrentInspection({
      id: Math.random().toString(36).substr(2, 9),
      checklistId: checklist.id,
      checklistTitle: checklist.title,
      date: Date.now(),
      answers: [],
      status: 'draft',
      complianceScore: 0
    });
    setView('new-inspection');
  };

  const handleSaveInspection = (inspection: Inspection) => {
    setInspections([inspection, ...inspections]);
    setView('inspections');
    setActiveChecklist(null);
  };

  const fetchInsights = async () => {
    if (inspections.length === 0) return;
    setLoading(true);
    try {
      const res = await gemini.getDashboardInsights(inspections);
      setAiInsights(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const NavItem = ({ id, icon: Icon, label }: { id: ViewState, icon: any, label: string }) => (
    <button
      onClick={() => setView(id)}
      className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-all ${
        view === id 
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
          : 'text-slate-600 hover:bg-slate-100'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className={`bg-white border-r border-slate-200 transition-all duration-300 flex flex-col ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-6 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <ClipboardCheck size={24} />
          </div>
          {isSidebarOpen && <h1 className="text-xl font-bold tracking-tight">ChecklistPro</h1>}
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <NavItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem id="checklists" icon={FileText} label="Checklists" />
          <NavItem id="inspections" icon={Activity} label="Inspections" />
          <NavItem id="action-plans" icon={AlertTriangle} label="Action Plans" />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-100">
            <Settings size={20} />
            {isSidebarOpen && <span className="font-medium">Settings</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold capitalize">{view.replace('-', ' ')}</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-slate-50 border border-slate-200 rounded-full py-2 pl-10 pr-4 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors">
              <Plus size={20} />
            </button>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto">
          {view === 'dashboard' && (
            <div className="space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Total Inspections', value: inspections.length, icon: Activity, color: 'text-blue-600', bg: 'bg-blue-50' },
                  { label: 'Avg Compliance', value: '91%', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
                  { label: 'Open Action Plans', value: actionPlans.filter(a => a.status !== 'completed').length, icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50' },
                  { label: 'Active Checklists', value: checklists.length, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-50' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className={`${stat.bg} ${stat.color} p-3 rounded-xl`}>
                      <stat.icon size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* AI Insights Card */}
              <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles size={20} className="text-yellow-400" />
                      <h3 className="text-lg font-bold">AI Management Insights</h3>
                    </div>
                    <button 
                      onClick={fetchInsights}
                      disabled={loading}
                      className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2"
                    >
                      {loading ? <Loader2 className="animate-spin" size={16} /> : <Activity size={16} />}
                      Refresh Analysis
                    </button>
                  </div>
                  
                  {aiInsights.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {aiInsights.map((insight, idx) => (
                        <div key={idx} className="bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
                          <p className="font-semibold text-sm mb-1">{insight.insight}</p>
                          <p className="text-xs text-blue-100 leading-relaxed">{insight.impact}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-blue-100 italic">Click Refresh to analyze current inspection trends with Gemini AI.</p>
                  )}
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold mb-6">Compliance Trend</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={inspections.slice().reverse()}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="date" tickFormatter={(d) => new Date(d).toLocaleDateString()} />
                        <YAxis hide />
                        <Tooltip />
                        <Line type="monotone" dataKey="complianceScore" stroke="#2563eb" strokeWidth={3} dot={{ fill: '#2563eb' }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-lg font-bold mb-6">Action Plan Status</h3>
                  <div className="h-64 flex flex-col items-center justify-center">
                    {actionPlans.length > 0 ? (
                       <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Pending', value: actionPlans.filter(a => a.status === 'pending').length },
                              { name: 'Completed', value: actionPlans.filter(a => a.status === 'completed').length },
                            ]}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            <Cell fill="#f97316" />
                            <Cell fill="#22c55e" />
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="text-center text-slate-400">
                        <CheckCircle size={48} className="mx-auto mb-2 opacity-20" />
                        <p>No action plans created yet</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {view === 'checklists' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {checklists.map((checklist) => (
                <div key={checklist.id} className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-md transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                      {checklist.category}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 group-hover:text-blue-600 transition-colors">{checklist.title}</h3>
                  <p className="text-slate-500 text-sm mb-6">{checklist.questions.length} items to check</p>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <img key={i} src={`https://picsum.photos/32/32?random=${i}`} className="w-8 h-8 rounded-full border-2 border-white" alt="Team member" />
                      ))}
                    </div>
                    <button 
                      onClick={() => handleStartInspection(checklist)}
                      className="bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors flex items-center gap-2"
                    >
                      Start Inspection <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              ))}
              <button className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 text-slate-400 hover:border-blue-300 hover:text-blue-500 transition-all">
                <div className="p-3 bg-slate-50 rounded-full">
                  <Plus size={32} />
                </div>
                <p className="font-semibold">Create New Checklist</p>
              </button>
            </div>
          )}

          {view === 'new-inspection' && activeChecklist && (
            <InspectionForm 
              checklist={activeChecklist} 
              onCancel={() => setView('checklists')} 
              onComplete={handleSaveInspection}
              onActionPlanCreated={(plan) => setActionPlans([...actionPlans, plan])}
            />
          )}

          {view === 'inspections' && (
             <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600">Checklist</th>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600">Date</th>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                      <th className="px-6 py-4 text-sm font-semibold text-slate-600 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {inspections.map((ins) => (
                      <tr key={ins.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 font-medium">{ins.checklistTitle}</td>
                        <td className="px-6 py-4 text-slate-500 text-sm">
                          {new Date(ins.date).toLocaleString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            ins.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                          }`}>
                            {ins.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className={`font-bold ${ins.complianceScore > 90 ? 'text-green-600' : 'text-orange-600'}`}>
                            {ins.complianceScore}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
             </div>
          )}

          {view === 'action-plans' && (
            <div className="space-y-6">
               <div className="flex gap-4 mb-8">
                <button className="bg-white border border-slate-200 px-4 py-2 rounded-lg font-medium text-blue-600 border-blue-100">All Status</button>
                <button className="bg-white border border-slate-200 px-4 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-50">Pending</button>
                <button className="bg-white border border-slate-200 px-4 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-50">Completed</button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {actionPlans.map((plan) => (
                  <div key={plan.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className={`p-3 rounded-xl ${plan.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'}`}>
                        {plan.status === 'completed' ? <CheckCircle2 /> : <AlertTriangle />}
                      </div>
                      <div>
                        <p className="font-bold text-lg mb-1">{plan.description}</p>
                        <div className="flex gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1"><Calendar size={14} /> Due: {plan.dueDate}</span>
                          <span className="flex items-center gap-1">Assigned: {plan.assignedTo}</span>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        const newPlans = actionPlans.map(p => p.id === plan.id ? {...p, status: p.status === 'completed' ? 'pending' : 'completed'} : p);
                        setActionPlans(newPlans);
                      }}
                      className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                        plan.status === 'completed' 
                          ? 'text-slate-400 border border-slate-200' 
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {plan.status === 'completed' ? 'Reopen' : 'Mark Completed'}
                    </button>
                  </div>
                ))}

                {actionPlans.length === 0 && (
                  <div className="py-20 text-center bg-white rounded-2xl border-2 border-dashed border-slate-100">
                    <AlertTriangle size={48} className="mx-auto mb-4 text-slate-200" />
                    <p className="text-slate-400 font-medium">No active action plans</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

// --- Sub-components ---

interface InspectionFormProps {
  checklist: Checklist;
  onCancel: () => void;
  onComplete: (inspection: Inspection) => void;
  onActionPlanCreated: (plan: ActionPlan) => void;
}

const InspectionForm: React.FC<InspectionFormProps> = ({ checklist, onCancel, onComplete, onActionPlanCreated }) => {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [loadingAi, setLoadingAi] = useState<string | null>(null);

  const handleAnswer = (questionId: string, value: any) => {
    setAnswers(prev => {
      const existing = prev.find(a => a.questionId === questionId);
      if (existing) {
        return prev.map(a => a.questionId === questionId ? { ...a, value } : a);
      }
      return [...prev, { questionId, value }];
    });
  };

  const handleAiActionPlan = async (questionId: string, questionText: string) => {
    setLoadingAi(questionId);
    try {
      const res = await gemini.generateActionPlan(questionText, "Standard inspection failure detected.");
      const newPlan: ActionPlan = {
        id: Math.random().toString(36).substr(2, 9),
        inspectionId: 'temp',
        questionId,
        description: res.description,
        dueDate: new Date(Date.now() + res.suggestedDays * 86400000).toISOString().split('T')[0],
        status: 'pending',
        assignedTo: 'Unassigned'
      };
      onActionPlanCreated(newPlan);
      alert(`AI Action Plan Created: ${res.description}`);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAi(null);
    }
  };

  const submit = () => {
    const passCount = answers.filter(a => a.value === true).length;
    const score = Math.round((passCount / checklist.questions.length) * 100);
    onComplete({
      id: Math.random().toString(36).substr(2, 9),
      checklistId: checklist.id,
      checklistTitle: checklist.title,
      date: Date.now(),
      answers,
      status: 'completed',
      complianceScore: score
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-3xl mx-auto overflow-hidden">
      <div className="bg-slate-900 p-8 text-white">
        <button onClick={onCancel} className="flex items-center gap-2 text-slate-400 hover:text-white mb-4 transition-colors">
          <ArrowLeft size={16} /> Back to Checklists
        </button>
        <h2 className="text-3xl font-bold">{checklist.title}</h2>
        <p className="text-slate-400 mt-2">Perform the inspection by answering the items below.</p>
      </div>

      <div className="p-8 space-y-12">
        {checklist.questions.map((q, idx) => {
          const currentAnswer = answers.find(a => a.questionId === q.id);
          const isFailed = currentAnswer?.value === false;

          return (
            <div key={q.id} className="space-y-4">
              <div className="flex items-start gap-4">
                <span className="bg-blue-50 text-blue-600 font-bold w-8 h-8 flex items-center justify-center rounded-lg shrink-0">
                  {idx + 1}
                </span>
                <p className="text-lg font-semibold pt-0.5">{q.text} {q.required && <span className="text-red-500">*</span>}</p>
              </div>

              {q.type === 'binary' && (
                <div className="flex gap-4 ml-12">
                  <button 
                    onClick={() => handleAnswer(q.id, true)}
                    className={`flex-1 py-4 rounded-xl border-2 font-bold transition-all ${
                      currentAnswer?.value === true 
                        ? 'border-green-600 bg-green-50 text-green-700' 
                        : 'border-slate-100 hover:border-slate-300'
                    }`}
                  >
                    PASS
                  </button>
                  <button 
                    onClick={() => handleAnswer(q.id, false)}
                    className={`flex-1 py-4 rounded-xl border-2 font-bold transition-all ${
                      currentAnswer?.value === false 
                        ? 'border-red-600 bg-red-50 text-red-700' 
                        : 'border-slate-100 hover:border-slate-300'
                    }`}
                  >
                    FAIL
                  </button>
                </div>
              )}

              {q.type === 'scale' && (
                <div className="flex gap-2 ml-12">
                  {[1, 2, 3, 4, 5].map(v => (
                    <button
                      key={v}
                      onClick={() => handleAnswer(q.id, v)}
                      className={`w-12 h-12 rounded-xl border-2 font-bold transition-all ${
                        currentAnswer?.value === v 
                          ? 'border-blue-600 bg-blue-50 text-blue-700' 
                          : 'border-slate-100 hover:border-slate-300'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              )}

              {/* AI Actions when failed */}
              {isFailed && (
                <div className="ml-12 p-4 bg-slate-50 rounded-xl border border-slate-200 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-600">This item failed. Need an action plan?</p>
                    <button 
                      onClick={() => handleAiActionPlan(q.id, q.text)}
                      disabled={loadingAi === q.id}
                      className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100"
                    >
                      {loadingAi === q.id ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} />}
                      AI Suggest Action
                    </button>
                  </div>
                </div>
              )}

              <div className="ml-12 flex items-center gap-4">
                <button className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-blue-600 transition-colors">
                  <Camera size={16} /> Add Photo
                </button>
                <button className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-blue-600 transition-colors">
                  <FileText size={16} /> Add Comment
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-8 bg-slate-50 border-t border-slate-200 flex justify-end gap-4">
        <button 
          onClick={onCancel}
          className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition-all"
        >
          Discard
        </button>
        <button 
          onClick={submit}
          disabled={answers.length < checklist.questions.filter(q => q.required).length}
          className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-200 transition-all"
        >
          Complete Inspection
        </button>
      </div>
    </div>
  );
};

export default App;
