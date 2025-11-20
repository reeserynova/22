
import React, { useState, useEffect, useRef } from 'react';
import { Document } from '../types';
import * as documentService from '../services/documentService';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import Modal from '../components/ui/Modal';

const DocumentViewerModal: React.FC<{ doc: Document | null; onClose: () => void }> = ({ doc, onClose }) => {
  if (!doc) return null;
  return (
    <Modal isOpen={!!doc} onClose={onClose} title={doc.fileName}>
      <div className="space-y-4">
        <div>
          <h4 className="font-semibold text-brand-light">Document Preview</h4>
          <div className="mt-2 p-2 border rounded-md h-64 flex items-center justify-center bg-brand-dark">
             <img src={doc.fileUrl} alt="Document preview" className="max-h-full max-w-full object-contain" />
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-brand-light">AI Analysis & Extracted Text</h4>
          <p className="mt-2 p-2 border rounded-md bg-brand-dark text-sm text-brand-muted h-48 overflow-y-auto whitespace-pre-wrap">
            {doc.extractedText}
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-brand-light">Details</h4>
          <p className="text-sm text-brand-muted">Uploaded: {doc.uploadDate}</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {doc.tags.map(tag => (
              <span key={tag} className={`px-2 py-1 text-xs font-medium rounded-full ${tag === 'ai-analyzed' ? 'bg-green-900 text-green-200' : 'bg-brand-gold/20 text-brand-gold'}`}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
};

const CameraModal: React.FC<{ isOpen: boolean; onClose: () => void; onCapture: (file: File) => void }> = ({ isOpen, onClose, onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const startStream = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            if (mounted) {
                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } else {
                stream.getTracks().forEach(track => track.stop());
            }
        } catch (err) {
            console.error("Camera Error:", err);
            if (mounted) setError("Could not access camera. Please ensure you have granted camera permissions.");
        }
    };
    
    if (isOpen) {
        startStream();
    }

    return () => {
        mounted = false;
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    };
  }, [isOpen]);

  const handleCapture = () => {
      if (videoRef.current) {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(videoRef.current, 0, 0);
            canvas.toBlob((blob) => {
                if (blob) {
                    const file = new File([blob], `camera_scan_${Date.now()}.jpg`, { type: 'image/jpeg' });
                    onCapture(file);
                }
            }, 'image/jpeg', 0.85);
        }
      }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Scan Document">
        <div className="flex flex-col space-y-4">
            {error ? (
                <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-center">
                    <p className="mb-2 font-bold">Camera Access Error</p>
                    <p className="text-sm">{error}</p>
                </div>
            ) : (
                <div className="relative w-full bg-black rounded-lg overflow-hidden aspect-[4/3] flex items-center justify-center">
                    <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                        <p className="text-xs text-white/70 bg-black/50 px-3 py-1 rounded-full">Align document within frame</p>
                    </div>
                </div>
            )}
            <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={onClose}>Cancel</Button>
                {!error && <Button onClick={handleCapture}>Capture Photo</Button>}
            </div>
        </div>
    </Modal>
  );
};

const DocumentCenterPage: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      setLoading(true);
      const docs = await documentService.getDocuments();
      setDocuments(docs);
      setLoading(false);
    };
    fetchDocuments();
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processUpload(file);
    }
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };
  
  const handleCameraCapture = async (file: File) => {
      setIsCameraOpen(false);
      await processUpload(file);
  };

  const processUpload = async (file: File) => {
      setUploading(true);
      try {
        const newDoc = await documentService.uploadDocument(file);
        setDocuments(prevDocs => [newDoc, ...prevDocs]);
      } catch (error) {
        console.error("Upload failed", error);
        alert(error instanceof Error ? error.message : "An unknown error occurred during upload.");
      } finally {
        setUploading(false);
      }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (uploading) return;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (uploading) return;
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (uploading) return;
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.match(/image.*|application\/pdf/)) {
          processUpload(file);
      } else {
          alert("Please upload a PDF or Image file.");
      }
      e.dataTransfer.clearData();
    }
  };

  const handleViewDocument = (doc: Document) => {
    console.log(`AUDIT: User viewed document ID: ${doc.id}, Name: ${doc.fileName}`);
    setSelectedDoc(doc);
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-brand-light mb-6">Document Center</h1>
      <Card className="mb-6">
        <h2 className="text-xl font-semibold mb-4">Upload New Document</h2>
        
        {uploading ? (
             <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-brand-muted/30 rounded-lg bg-brand-surface/20 h-64">
                <Spinner />
                <p className="mt-4 font-semibold text-brand-gold">Processing Document...</p>
                <p className="text-sm text-brand-muted">AI is analyzing your file. This may take a few seconds.</p>
             </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* File Upload Zone */}
                <div
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 flex flex-col items-center justify-center gap-3
                    ${isDragging ? 'border-brand-gold bg-brand-surface' : 'border-brand-muted/40 hover:border-brand-gold hover:bg-brand-surface/30'}
                    cursor-pointer h-64`}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    accept=".pdf,.jpg,.jpeg,.png" 
                    onChange={handleFileUpload} 
                    className="hidden" 
                  />
                  <div className="p-4 bg-brand-dark rounded-full">
                      <svg className="h-8 w-8 text-brand-gold" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                  </div>
                  <div>
                      <p className="font-semibold text-brand-light">Upload File</p>
                      <p className="text-xs text-brand-muted mt-1">Drag & drop or click to browse</p>
                      <p className="text-[10px] text-brand-muted uppercase mt-2 tracking-wider">PDF, JPG, PNG</p>
                  </div>
                </div>

                {/* Camera Zone */}
                <div 
                    onClick={() => setIsCameraOpen(true)}
                    className="border-2 border-dashed border-brand-muted/40 hover:border-brand-gold hover:bg-brand-surface/30 rounded-lg p-8 text-center transition-all duration-200 flex flex-col items-center justify-center gap-3 cursor-pointer h-64"
                >
                    <div className="p-4 bg-brand-dark rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <div>
                        <p className="font-semibold text-brand-light">Use Camera</p>
                        <p className="text-xs text-brand-muted mt-1">Take a photo of your document</p>
                        <p className="text-[10px] text-brand-muted uppercase mt-2 tracking-wider">Instant AI Scan</p>
                    </div>
                </div>
            </div>
        )}
      </Card>

      <Card>
        <h2 className="text-xl font-semibold mb-4">Your Documents</h2>
        {loading ? <Spinner /> : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-brand-muted/20">
                    <th className="p-3">File Name</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Upload Date</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map(doc => (
                    <tr key={doc.id} className="border-b border-brand-muted/20 hover:bg-brand-dark">
                      <td className="p-3 font-medium">{doc.fileName}</td>
                      <td className="p-3">{doc.fileType}</td>
                      <td className="p-3">{doc.uploadDate}</td>
                      <td className="p-3">
                        <Button variant="secondary" onClick={() => handleViewDocument(doc)}>View</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {documents.map(doc => (
                <div key={doc.id} className="p-4 rounded-lg border border-brand-muted/20">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-brand-light break-all">{doc.fileName}</p>
                      <p className="text-sm text-brand-muted mt-1">{doc.fileType} - {doc.uploadDate}</p>
                    </div>
                    <Button variant="secondary" onClick={() => handleViewDocument(doc)} className="px-3 py-1 text-sm flex-shrink-0 ml-2">View</Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      <DocumentViewerModal doc={selectedDoc} onClose={() => setSelectedDoc(null)} />
      
      <CameraModal 
        isOpen={isCameraOpen} 
        onClose={() => setIsCameraOpen(false)} 
        onCapture={handleCameraCapture} 
      />
    </div>
  );
};

export default DocumentCenterPage;
