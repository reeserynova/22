
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Doctor } from '../types';
import * as doctorService from '../services/doctorService';
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import CalendlyEmbed from '../components/CalendlyEmbed';

const DoctorProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBookingModalOpen, setBookingModalOpen] = useState(false);

  useEffect(() => {
    const fetchDoctor = async () => {
      if (id) {
        setLoading(true);
        const fetchedDoctor = await doctorService.getDoctorById(id);
        setDoctor(fetchedDoctor || null);
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [id]);

  if (loading) return <Spinner />;

  if (!doctor) {
    return (
      <div>
        <h1 className="text-2xl font-bold">Doctor not found</h1>
        <Link to="/doctors" className="text-brand-gold hover:underline">Back to Directory</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <Link to="/doctors" className="text-brand-gold hover:underline">
          &larr; Back to Directory
        </Link>
      </div>
      <Card>
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          <div className="text-center flex-shrink-0">
            <img src={doctor.avatarUrl} alt={doctor.name} className="w-40 h-40 rounded-full mx-auto mb-4" />
             <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <Button onClick={() => setBookingModalOpen(true)} className="flex-grow">Book Appointment</Button>
                <Link to={`/consultation/${doctor.id}`} className="flex-grow">
                    <Button variant="secondary" className="w-full">Start Consultation</Button>
                </Link>
            </div>
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-brand-light">{doctor.name}</h1>
            <p className="text-xl text-brand-gold">{doctor.specialty}</p>
            <p className="text-brand-muted mt-1">{doctor.location}</p>
            <div className="mt-6">
              <h2 className="text-xl font-semibold border-b border-brand-muted/20 pb-2 mb-2">About</h2>
              <p className="text-brand-muted whitespace-pre-line">{doctor.bio}</p>
            </div>
            <div className="mt-6">
              <h2 className="text-xl font-semibold border-b border-brand-muted/20 pb-2 mb-2">Availability</h2>
              <div className="flex gap-2">
                {doctor.availability.map(day => (
                  <span key={day} className="px-3 py-1 bg-green-900 text-green-200 text-sm font-medium rounded-full">{day}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>
      {isBookingModalOpen && (
        <CalendlyEmbed 
          isOpen={isBookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          url={doctor.calendlyUrl}
        />
      )}
    </div>
  );
};

export default DoctorProfilePage;
