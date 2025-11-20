
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import * as dataService from '../services/dataService';
import { Appointment, Document } from '../types';
import { formatDate } from '../utils/helpers';

interface DailyTask {
  id: number;
  text: string;
  completed: boolean;
}

const DashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Journal State
  const [journalEntry, setJournalEntry] = useState(() => {
    return localStorage.getItem('v3r_journal_draft') || '';
  });

  const [tasks, setTasks] = useState<DailyTask[]>([
    { id: 1, text: 'Drink 8 glasses of water', completed: false },
    { id: 2, text: 'Take vitamins', completed: false },
    { id: 3, text: '15 mins stretching', completed: false },
  ]);

  const toggleTask = (id: number) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const handleJournalChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setJournalEntry(text);
    localStorage.setItem('v3r_journal_draft', text);
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [nextAppointment, recentDocuments] = await Promise.all([
          dataService.getNextAppointment(),
          dataService.getRecentDocuments(),
        ]);
        setAppointment(nextAppointment);
        setDocuments(recentDocuments);
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold text-brand-light mb-6">{t('dashboard.title')}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Next Appointment */}
        <Card>
          <h2 className="text-xl font-semibold mb-4 text-brand-light">{t('dashboard.nextAppointment')}</h2>
          {appointment ? (
            <div>
              <p className="text-lg font-medium text-brand-gold">{appointment.doctorName}</p>
              <p className="text-brand-muted">{appointment.specialty}</p>
              <p className="text-brand-muted mt-2">{formatDate(appointment.date)} at {appointment.time}</p>
            </div>
          ) : (
            <p className="text-brand-muted">{t('dashboard.noAppointments')}</p>
          )}
        </Card>

        {/* Daily Journal / Book Entry (Replaces Steps) */}
        <Card className="flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-brand-light">{t('dashboard.dailyJournal')}</h2>
            <span className="text-xs text-brand-muted">{new Date().toLocaleDateString()}</span>
          </div>
          <textarea 
            className="w-full h-32 bg-brand-dark border border-brand-muted/30 rounded-md p-3 text-brand-light focus:outline-none focus:ring-1 focus:ring-brand-gold resize-none text-sm placeholder-brand-muted/50"
            placeholder={t('dashboard.journalPlaceholder')}
            value={journalEntry}
            onChange={handleJournalChange}
          />
          <div className="mt-2 text-right">
            <span className="text-xs text-brand-gold opacity-80">{t('dashboard.autoSaved')}</span>
          </div>
        </Card>

        {/* Daily Goals (Tasks) */}
        <Card>
            <h2 className="text-xl font-semibold mb-4 text-brand-light">{t('dashboard.dailyGoals')}</h2>
            <div className="space-y-3">
                {tasks.map(task => (
                    <div 
                        key={task.id} 
                        onClick={() => toggleTask(task.id)}
                        className={`flex items-center p-3 rounded-lg cursor-pointer border transition-all duration-500 ease-out ${
                            task.completed 
                                ? 'bg-green-900/20 border-green-500/30' 
                                : 'bg-brand-dark/30 border-transparent hover:bg-brand-dark hover:border-brand-muted/20'
                        }`}
                    >
                        <div className={`w-5 h-5 rounded-full border mr-3 flex items-center justify-center transition-all duration-500 ${
                            task.completed ? 'bg-green-500 border-green-500' : 'border-brand-muted'
                        }`}>
                             <svg 
                                className={`w-3 h-3 text-white transition-all duration-300 ${task.completed ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`} 
                                fill="none" viewBox="0 0 24 24" stroke="currentColor"
                             >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                             </svg>
                        </div>
                        <span className={`transition-all duration-500 ${
                            task.completed ? 'text-brand-muted line-through' : 'text-brand-light'
                        }`}>
                            {task.text}
                        </span>
                    </div>
                ))}
            </div>
        </Card>

        {/* Recent Documents */}
        <Card className="md:col-span-2">
          <h2 className="text-xl font-semibold mb-4 text-brand-light">{t('dashboard.recentDocuments')}</h2>
          <ul className="space-y-3">
            {documents.length > 0 ? documents.map(doc => (
              <li key={doc.id} className="flex items-center justify-between p-2 rounded-md hover:bg-brand-dark">
                <span className="font-medium">{doc.fileName}</span>
                <span className="text-sm text-brand-muted">{formatDate(doc.uploadDate)}</span>
              </li>
            )) : <p className="text-brand-muted">{t('dashboard.noDocuments')}</p>}
          </ul>
        </Card>
        
        {/* Symptom Checker */}
        <Card className="flex flex-col items-center justify-center bg-brand-gold text-brand-dark">
          <h2 className="text-xl font-semibold mb-2">{t('dashboard.symptomCheckerPromo.title')}</h2>
          <p className="text-center mb-4">{t('dashboard.symptomCheckerPromo.text')}</p>
          <Link to="/symptom-checker" className="px-6 py-2 bg-brand-light text-brand-dark font-semibold rounded-full hover:bg-opacity-90 transition shadow-md">
            {t('dashboard.symptomCheckerPromo.button')}
          </Link>
        </Card>
        
        {/* Medication Reminders (quick link) */}
        <Card>
            <h2 className="text-xl font-semibold mb-4 text-brand-light">{t('dashboard.medicationPromo.title')}</h2>
            <p className="mb-4 text-brand-muted">{t('dashboard.medicationPromo.text')}</p>
            <Link to="/medications" className="font-medium text-brand-gold hover:underline">
                {t('dashboard.medicationPromo.link')}
            </Link>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;