
import { supabase, isSupabaseConfigured } from '../supabaseClient';
import { Appointment, Document } from '../types';
import * as documentService from './documentService';
import { DUMMY_APPOINTMENT } from '../constants';

export const getNextAppointment = async (): Promise<Appointment | null> => {
  if (!isSupabaseConfigured) {
    return DUMMY_APPOINTMENT;
  }

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    // Fetch the nearest future appointment
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('user_id', user.id)
      .gte('date', new Date().toISOString().split('T')[0]) // appointments today or later
      .order('date', { ascending: true })
      .order('time', { ascending: true })
      .limit(1)
      .single();

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      doctorName: data.doctor_name,
      specialty: data.specialty,
      date: data.date,
      time: data.time
    };
  } catch (error) {
    console.warn("Error fetching appointments (using dummy data):", error);
    return DUMMY_APPOINTMENT;
  }
};

export const getRecentDocuments = async (): Promise<Document[]> => {
  const allDocs = await documentService.getDocuments();
  return allDocs.slice(0, 3); // Return top 3 recent
};
