
import { supabase, isSupabaseConfigured } from '../supabaseClient';
import { Medication } from '../types';
import { DUMMY_MEDICATIONS } from '../constants';

export const getMedications = async (): Promise<Medication[]> => {
  if (!isSupabaseConfigured) {
    return DUMMY_MEDICATIONS;
  }

  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('medications')
      .select('*')
      .eq('user_id', user.id);

    if (error) throw error;
    
    if (!data || data.length === 0) {
        return []; 
    }

    return data.map((med: any) => ({
      id: med.id,
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      time: med.time
    }));
  } catch (error) {
    console.warn("Error fetching medications (using dummy data):", error);
    return DUMMY_MEDICATIONS;
  }
};

export const addMedication = async (med: Omit<Medication, 'id'>): Promise<Medication> => {
  if (!isSupabaseConfigured) {
    // Mock return
    return { ...med, id: `mock-${Date.now()}` };
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('medications')
    .insert([{
      user_id: user.id,
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      time: med.time
    }])
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    name: data.name,
    dosage: data.dosage,
    frequency: data.frequency,
    time: data.time
  };
};

export const updateMedication = async (updatedMed: Medication): Promise<Medication> => {
  if (!isSupabaseConfigured) {
    return updatedMed;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('medications')
    .update({
      name: updatedMed.name,
      dosage: updatedMed.dosage,
      frequency: updatedMed.frequency,
      time: updatedMed.time
    })
    .eq('id', updatedMed.id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    name: data.name,
    dosage: data.dosage,
    frequency: data.frequency,
    time: data.time
  };
};

export const deleteMedication = async (id: string): Promise<void> => {
  if (!isSupabaseConfigured) {
    return;
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('medications')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) throw error;
};
