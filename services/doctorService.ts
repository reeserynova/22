
import { supabase, isSupabaseConfigured } from '../supabaseClient';
import { Doctor } from '../types';
import { DUMMY_DOCTORS } from '../constants';

export const getDoctors = async (): Promise<Doctor[]> => {
  if (!isSupabaseConfigured) {
    return DUMMY_DOCTORS;
  }

  try {
    const { data, error } = await supabase.from('doctors').select('*');
    
    if (error) throw error;
    if (!data || data.length === 0) return DUMMY_DOCTORS;

    // Map snake_case to camelCase
    return data.map((doc: any) => ({
      id: doc.id,
      name: doc.name,
      specialty: doc.specialty,
      location: doc.location,
      availability: doc.availability || [],
      bio: doc.bio,
      avatarUrl: doc.avatar_url,
      calendlyUrl: doc.calendly_url
    }));
  } catch (error) {
    console.warn("Error fetching doctors (using dummy data):", error);
    return DUMMY_DOCTORS;
  }
};

export const getDoctorById = async (id: string): Promise<Doctor | undefined> => {
  if (!isSupabaseConfigured) {
    return DUMMY_DOCTORS.find(d => d.id === id);
  }

  try {
    const { data, error } = await supabase
      .from('doctors')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return undefined;

    return {
      id: data.id,
      name: data.name,
      specialty: data.specialty,
      location: data.location,
      availability: data.availability || [],
      bio: data.bio,
      avatarUrl: data.avatar_url,
      calendlyUrl: data.calendly_url
    };
  } catch (error) {
    console.warn("Error fetching doctor by ID (using dummy data):", error);
    return DUMMY_DOCTORS.find(d => d.id === id);
  }
};
