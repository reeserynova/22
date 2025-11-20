
import React, { useState, useEffect } from 'react';
import { Medication } from '../types';
import * as medicationService from '../services/medicationService';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Spinner from '../components/ui/Spinner';

const MedicationForm: React.FC<{
  medication: Medication | null;
  onSave: (med: Omit<Medication, 'id'> | Medication) => void;
  onCancel: () => void;
}> = ({ medication, onSave, onCancel }) => {
  const [formState, setFormState] = useState({
    name: medication?.name || '',
    dosage: medication?.dosage || '',
    frequency: medication?.frequency || '',
    time: medication?.time || '08:00',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (medication) {
      onSave({ ...medication, ...formState });
    } else {
      onSave(formState);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Medication Name" name="name" value={formState.name} onChange={handleChange} required />
      <Input label="Dosage (e.g., 10mg)" name="dosage" value={formState.dosage} onChange={handleChange} required />
      <Input label="Frequency" name="frequency" value={formState.frequency} onChange={handleChange} required />
      <Input label="Time" name="time" type="time" value={formState.time} onChange={handleChange} required />
      <div className="flex justify-end gap-4 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
};


const MedicationPage: React.FC = () => {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medication | null>(null);

  const fetchMedications = async () => {
    setLoading(true);
    const meds = await medicationService.getMedications();
    setMedications(meds);
    setLoading(false);
  };
  
  useEffect(() => {
    fetchMedications();
  }, []);

  const handleSave = async (med: Omit<Medication, 'id'> | Medication) => {
    if ('id' in med) {
      await medicationService.updateMedication(med);
    } else {
      await medicationService.addMedication(med);
    }
    await fetchMedications();
    closeModal();
  };

  const handleDelete = async (id: string) => {
    if(window.confirm('Are you sure you want to delete this medication?')) {
        await medicationService.deleteMedication(id);
        await fetchMedications();
    }
  };
  
  const openModal = (med: Medication | null = null) => {
    setEditingMed(med);
    setModalOpen(true);
  };

  const closeModal = () => {
    setEditingMed(null);
    setModalOpen(false);
  };

  return (
    <div>
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:justify-between sm:items-center">
        <h1 className="text-3xl font-bold text-brand-light">Medication Reminders</h1>
        <Button onClick={() => openModal()}>Add Medication</Button>
      </div>
      
      <Card>
        {loading ? <Spinner /> : (
          <div className="space-y-4">
            {medications.length > 0 ? medications.map(med => (
              <div key={med.id} className="p-4 rounded-md border border-brand-muted/20">
                <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center">
                    <div>
                        <p className="font-bold text-lg">{med.name}</p>
                        <p className="text-brand-muted">{med.dosage} - {med.frequency}</p>
                        <p className="text-brand-gold font-semibold">Next dose at: {med.time}</p>
                    </div>
                    <div className="flex gap-2 self-start sm:self-center flex-shrink-0">
                        <Button variant="secondary" onClick={() => openModal(med)}>Edit</Button>
                        <Button variant="danger" onClick={() => handleDelete(med.id)}>Delete</Button>
                    </div>
                </div>
              </div>
            )) : <p>No medications added yet.</p>}
          </div>
        )}
      </Card>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingMed ? 'Edit Medication' : 'Add Medication'}>
        <MedicationForm medication={editingMed} onSave={handleSave} onCancel={closeModal} />
      </Modal>
    </div>
  );
};

export default MedicationPage;
