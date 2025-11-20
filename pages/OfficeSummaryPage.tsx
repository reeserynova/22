
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import Card from '../components/ui/Card';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import { EMERGENCY_CONTACTS, COUNTRIES_LIST } from '../constants';

interface Source {
  title: string;
  uri: string;
}

interface MapPlace {
  title: string;
  uri: string;
}

interface EmergencyContact {
  name: string;
  number: string;
}

const OfficeSummaryPage: React.FC = () => {
  const [country, setCountry] = useState<string>('United States');
  const [countryInput, setCountryInput] = useState<string>('United States');
  
  const [newsSummary, setNewsSummary] = useState<string>('');
  const [sources, setSources] = useState<Source[]>([]);
  const [contacts, setContacts] = useState<EmergencyContact[]>(EMERGENCY_CONTACTS);
  
  const [loadingNews, setLoadingNews] = useState<boolean>(true);
  const [loadingContacts, setLoadingContacts] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Maps Grounding State
  const [places, setPlaces] = useState<MapPlace[]>([]);
  const [placesSummary, setPlacesSummary] = useState<string>('');
  const [loadingPlaces, setLoadingPlaces] = useState<boolean>(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [hasSearchedPlaces, setHasSearchedPlaces] = useState<boolean>(false);
  const [userCoordinates, setUserCoordinates] = useState<{lat: number, lng: number} | null>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const fetchHealthNews = async (searchCountry: string) => {
    setLoadingNews(true);
    setError(null);
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Find the latest significant public health news, current outbreaks (like Flu, COVID-19, or others), and general health trends for ${searchCountry} from the last 7 days. Summarize the top 4 stories concisely in a bulleted list.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      if (response.text) {
        setNewsSummary(response.text);
      }

      // Extract grounding chunks for sources
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        const uniqueSources: Source[] = [];
        const seenUrls = new Set();

        chunks.forEach((chunk: any) => {
          if (chunk.web?.uri && chunk.web?.title && !seenUrls.has(chunk.web.uri)) {
            seenUrls.add(chunk.web.uri);
            uniqueSources.push({
              title: chunk.web.title,
              uri: chunk.web.uri,
            });
          }
        });
        setSources(uniqueSources);
      }
    } catch (err) {
      console.warn("Failed to fetch news", err);
      setError("Unable to load live health news at this moment. Please try again later.");
    } finally {
      setLoadingNews(false);
    }
  };

  const fetchEmergencyContacts = async (searchCountry: string) => {
    setLoadingContacts(true);
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Provide the 3 most important emergency contact numbers for ${searchCountry} (e.g. Police, Ambulance, Fire/General Emergency). 
        Return ONLY a JSON array with objects containing "name" and "number". 
        Example: [{"name": "Police", "number": "911"}]. Do not use Markdown formatting.`,
      });

      const text = response.text || '';
      // Clean up any markdown code blocks if the model adds them despite instructions
      const cleanJson = text.replace(/```json|```/g, '').trim();
      
      const fetchedContacts: EmergencyContact[] = JSON.parse(cleanJson);
      
      if (Array.isArray(fetchedContacts) && fetchedContacts.length > 0) {
        setContacts(fetchedContacts);
      } else {
        setContacts(EMERGENCY_CONTACTS); // Fallback
      }
    } catch (err) {
      console.warn("Failed to fetch dynamic contacts, using default.", err);
      if (searchCountry.toLowerCase().includes('united states') || searchCountry.toLowerCase().includes('usa') || searchCountry.toLowerCase() === 'us') {
          setContacts(EMERGENCY_CONTACTS);
      } else {
          // Keep existing or empty if completely failed
      }
    } finally {
      setLoadingContacts(false);
    }
  };

  const handleFindNearbyPlaces = () => {
    if (!navigator.geolocation) {
        setLocationError("Geolocation is not supported by your browser.");
        return;
    }
    setLoadingPlaces(true);
    setLocationError(null);
    setHasSearchedPlaces(true);
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
                const { latitude, longitude } = position.coords;
                setUserCoordinates({ lat: latitude, lng: longitude });
                
                const response = await ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: "Find 5 top-rated hospitals, clinics, and health centers nearby. Provide a concise summary of them.",
                    config: {
                        tools: [{googleMaps: {}}],
                        toolConfig: {
                            retrievalConfig: {
                                latLng: {
                                    latitude: latitude,
                                    longitude: longitude
                                }
                            }
                        }
                    },
                });
                
                setPlacesSummary(response.text || '');
                
                const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
                const foundPlaces: MapPlace[] = [];
                
                if (chunks) {
                    chunks.forEach((chunk: any) => {
                        // The API usually returns 'maps' object inside the chunk for Google Maps tool
                        if (chunk.maps) {
                            const title = chunk.maps.title || "Health Facility";
                            const uri = chunk.maps.uri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(title)}`;
                            
                            // Deduplicate based on URI
                            if (!foundPlaces.some(p => p.uri === uri)) {
                                foundPlaces.push({ title, uri });
                            }
                        }
                    });
                }
                setPlaces(foundPlaces);

            } catch (err) {
                console.error("Error fetching places:", err);
                setLocationError("Failed to find nearby places. The map service might be temporarily unavailable.");
            } finally {
                setLoadingPlaces(false);
            }
        },
        (err) => {
            console.error("Geolocation denied:", err.message);
            setLocationError("Permission denied. Please enable location services in your browser to find nearby facilities.");
            setLoadingPlaces(false);
        }
    );
  };

  useEffect(() => {
    // Initial load
    fetchHealthNews('United States');
  }, []);

  const handleCountryUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!countryInput.trim()) return;
    
    setCountry(countryInput);
    fetchHealthNews(countryInput);
    fetchEmergencyContacts(countryInput);
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
            <h1 className="text-3xl font-bold text-brand-light">Office Health Summary</h1>
            <p className="text-sm text-brand-muted mt-1">
                Viewing data for: <span className="text-brand-gold font-semibold">{country}</span>
            </p>
        </div>
        
        <form onSubmit={handleCountryUpdate} className="flex gap-2 w-full md:w-auto">
            <div className="flex-grow md:w-64 relative">
                 <input
                    list="country-list"
                    type="text"
                    value={countryInput}
                    onChange={(e) => setCountryInput(e.target.value)}
                    placeholder="Select or type country..."
                    className="w-full px-3 py-2 bg-brand-surface border border-brand-muted/30 rounded-md shadow-sm placeholder-brand-muted/70 focus:outline-none focus:ring-brand-gold focus:border-brand-gold sm:text-sm text-brand-light"
                  />
                  <datalist id="country-list">
                    {COUNTRIES_LIST.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
            </div>
            <Button type="submit" disabled={loadingNews || loadingContacts}>
                Update View
            </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Content Column: News & Maps */}
        <div className="lg:col-span-2 space-y-6">
            {/* Live News Section */}
            <Card>
              <h2 className="text-xl font-semibold mb-4 text-brand-light flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
                Latest Public Health News ({country})
              </h2>
              
              {loadingNews ? (
                <div className="flex flex-col items-center justify-center h-48">
                  <Spinner />
                  <p className="mt-4 text-brand-muted">Scanning health reports for {country}...</p>
                </div>
              ) : error ? (
                <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg text-red-200">
                  {error}
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="prose prose-invert max-w-none">
                    <div className="whitespace-pre-wrap text-brand-light leading-relaxed">
                      {newsSummary}
                    </div>
                  </div>

                  {sources.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-brand-muted/20">
                      <h3 className="text-sm font-semibold text-brand-muted uppercase tracking-wider mb-3">Sources</h3>
                      <ul className="space-y-2">
                        {sources.map((source, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm">
                             <span className="text-brand-gold mt-1">•</span>
                             <a 
                                href={source.uri} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-brand-muted hover:text-brand-gold transition-colors underline decoration-brand-muted/30 hover:decoration-brand-gold"
                             >
                               {source.title}
                             </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </Card>

            {/* Google Maps Grounding Section */}
            <Card>
                <h2 className="text-xl font-semibold mb-4 text-brand-light flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    Nearby Health Facilities
                </h2>
                
                {!hasSearchedPlaces ? (
                    <div className="text-center py-8 bg-brand-dark/30 rounded-lg">
                        <p className="text-brand-muted mb-4">
                            Find hospitals, clinics, and health centers near your current location.
                        </p>
                        <Button onClick={handleFindNearbyPlaces}>
                            Find Nearby Facilities
                        </Button>
                        <p className="text-xs text-brand-muted mt-2">Uses your browser's location services.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {userCoordinates && (
                             <div className="w-full h-72 bg-brand-dark rounded-lg overflow-hidden border border-brand-muted/30 relative">
                                <iframe 
                                    width="100%" 
                                    height="100%" 
                                    frameBorder="0" 
                                    scrolling="no" 
                                    marginHeight={0} 
                                    marginWidth={0} 
                                    src={`https://maps.google.com/maps?q=hospitals+clinics+health+centers&ll=${userCoordinates.lat},${userCoordinates.lng}&z=13&output=embed`}
                                    title="Nearby Health Facilities Map"
                                    className="absolute inset-0"
                                ></iframe>
                            </div>
                        )}

                        {loadingPlaces ? (
                            <div className="flex flex-col items-center justify-center py-8">
                                <Spinner />
                                <p className="mt-4 text-brand-muted">Analyzing nearby locations with AI...</p>
                            </div>
                        ) : locationError ? (
                            <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg text-center">
                                <p className="text-red-200 mb-3">{locationError}</p>
                                <Button variant="secondary" onClick={handleFindNearbyPlaces}>Try Again</Button>
                            </div>
                        ) : (
                            <div className="space-y-4 animate-fade-in">
                                <div className="prose prose-invert max-w-none text-sm text-brand-muted">
                                    <p className="italic border-l-4 border-brand-gold pl-4">{placesSummary}</p>
                                </div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                                    {places.map((place, idx) => (
                                        <a 
                                            key={idx}
                                            href={place.uri}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center p-3 rounded-lg bg-brand-surface border border-brand-muted/20 hover:border-brand-gold hover:bg-brand-dark transition-all group"
                                        >
                                            <div className="bg-brand-gold/10 p-2 rounded-full mr-3 group-hover:bg-brand-gold/20">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                            </div>
                                            <div className="overflow-hidden">
                                                <span className="font-medium text-brand-light block truncate">{place.title}</span>
                                                <span className="text-xs text-brand-gold">View on Maps &rarr;</span>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                                
                                {places.length === 0 && !loadingPlaces && (
                                     <p className="text-brand-muted text-center py-4">No specific locations found via AI. Check the map above.</p>
                                )}
                                
                                 <div className="text-right">
                                     <Button variant="secondary" onClick={handleFindNearbyPlaces} className="text-sm py-1">Refresh Location</Button>
                                 </div>
                            </div>
                        )}
                    </div>
                )}
            </Card>
        </div>

        {/* Sidebar Column: Contacts & Static Info */}
        <div className="space-y-6">
            <Card>
                <h2 className="text-xl font-semibold mb-4 text-brand-light flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  Emergency Contacts ({country})
                </h2>
                
                {loadingContacts ? (
                    <div className="flex justify-center py-4"><Spinner /></div>
                ) : (
                    <ul className="space-y-3">
                        {contacts.map((contact, index) => (
                        <li key={`${contact.name}-${index}`} className="border-b border-brand-muted/20 pb-2 last:border-0">
                            <p className="font-medium text-brand-light">{contact.name}</p>
                            <a href={`tel:${contact.number}`} className="text-brand-gold hover:underline text-lg">{contact.number}</a>
                        </li>
                        ))}
                    </ul>
                )}
            </Card>

            <Card className="bg-brand-surface/50 border border-brand-muted/10">
                <h2 className="text-lg font-semibold mb-3 text-brand-light">General Guidance</h2>
                <p className="text-sm text-brand-muted">
                    Health recommendations change frequently based on new data. Always verify specific medical advice with your primary care provider or local health authority.
                </p>
            </Card>
        </div>

      </div>
    </div>
  );
};

export default OfficeSummaryPage;
