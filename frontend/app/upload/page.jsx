/**
 * Upload Page — /upload
 *
 * Allows artists to upload a new track.
 * Sends multipart/form-data to POST /api/tracks.
 *
 * Fields:
 * - Title (required)
 * - Genre (required)
 * - Audio file MP3 (required)
 * - Cover image (optional)
 * - Ownership confirmation checkbox (required)
 *
 * Built by Daniel Ogue
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { HiUpload, HiMusicNote, HiPhotograph, HiCheckCircle } from 'react-icons/hi';
import useAuth from '@/hooks/useAuth';
import { tracksApi } from '@/lib/api';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import GlassCard from '@/components/ui/GlassCard';

const GENRES = [
  'Afrobeats', 'Hip-Hop', 'R&B', 'Pop', 'Electronic',
  'Jazz', 'Classical', 'Reggae', 'Gospel', 'Rock', 'Other'
];

export default function UploadPage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    genre: '',
    ownershipConfirmed: false
  });
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [errors, setErrors] = useState({});

  // Redirect if not an artist
  useEffect(() => {
    if (!isLoading && (!isLoggedIn || user?.role !== 'artist')) {
      router.push('/');
    }
  }, [isLoggedIn, isLoading, user, router]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  // Handle cover image selection — show preview
  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverFile(file);
    // Create a local URL for preview
    const previewUrl = URL.createObjectURL(file);
    setCoverPreview(previewUrl);
  };

  // Handle audio file selection
  const handleAudioChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAudioFile(file);
    if (errors.audio) setErrors(prev => ({ ...prev, audio: '' }));
  };

  // Validate form before submitting
  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Track title is required';
    if (!formData.genre) newErrors.genre = 'Please select a genre';
    if (!audioFile) newErrors.audio = 'Audio file is required';
    if (!formData.ownershipConfirmed) newErrors.ownership = 'You must confirm ownership';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Upload mutation — sends multipart/form-data
  const uploadMutation = useMutation({
    mutationFn: () => {
      // Build FormData object for file upload
      const data = new FormData();
      data.append('title', formData.title);
      data.append('genre', formData.genre);
      data.append('ownershipConfirmed', formData.ownershipConfirmed);
      data.append('audio', audioFile);
      if (coverFile) data.append('cover', coverFile);
      return tracksApi.upload(data);
    },
    onSuccess: () => {
      toast.success('Track uploaded! Awaiting admin approval 🎵');
      router.push('/dashboard');
    },
    onError: (error) => {
      setErrors({ api: error.message });
      toast.error(error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    uploadMutation.mutate();
  };

  if (isLoading) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen px-4 md:px-8 py-8 max-w-2xl mx-auto"
    >
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-text-primary">Upload Track</h1>
        <p className="text-text-secondary mt-1">
          Your track will be reviewed by our team before going public.
        </p>
      </div>

      <GlassCard className="p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* API error */}
          {errors.api && (
            <div className="bg-error/10 border border-error/30 rounded-xl px-4 py-3 text-sm text-error">
              {errors.api}
            </div>
          )}

          {/* Title */}
          <Input
            label="Track Title"
            type="text"
            name="title"
            placeholder="Enter track title"
            value={formData.title}
            onChange={handleChange}
            error={errors.title}
            icon={HiMusicNote}
            required
          />

          {/* Genre */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">
              Genre <span className="text-error">*</span>
            </label>
            <select
              name="genre"
              value={formData.genre}
              onChange={handleChange}
              className={`
                w-full px-4 py-3 bg-white/5 border rounded-xl
                text-text-primary text-sm min-h-[44px]
                focus:outline-none focus:ring-2 focus:ring-primary/50
                transition-all duration-200
                ${errors.genre ? 'border-error' : 'border-white/10 hover:border-white/20'}
              `}
            >
              <option value="" className="bg-[#1a1a1a]">Select a genre</option>
              {GENRES.map(g => (
                <option key={g} value={g} className="bg-[#1a1a1a]">{g}</option>
              ))}
            </select>
            {errors.genre && <p className="text-xs text-error">{errors.genre}</p>}
          </div>

          {/* Audio file upload */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">
              Audio File (MP3) <span className="text-error">*</span>
            </label>
            <label className={`
              flex flex-col items-center justify-center gap-2
              border-2 border-dashed rounded-xl p-8 cursor-pointer
              transition-all duration-200
              ${errors.audio ? 'border-error/50' : 'border-white/10 hover:border-primary/50'}
              ${audioFile ? 'bg-primary/5' : 'bg-white/5'}
            `}>
              <input
                type="file"
                accept=".mp3,.wav,.ogg,.m4a"
                onChange={handleAudioChange}
                className="hidden"
              />
              <HiUpload className={`text-3xl ${audioFile ? 'text-primary' : 'text-text-secondary'}`} />
              {audioFile ? (
                <div className="text-center">
                  <p className="text-sm font-medium text-primary">{audioFile.name}</p>
                  <p className="text-xs text-text-secondary mt-1">
                    {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-sm text-text-secondary">Click to upload audio</p>
                  <p className="text-xs text-text-secondary/50 mt-1">MP3, WAV, OGG up to 20MB</p>
                </div>
              )}
            </label>
            {errors.audio && <p className="text-xs text-error">{errors.audio}</p>}
          </div>

          {/* Cover image upload */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">
              Cover Image <span className="text-text-secondary/40">(optional)</span>
            </label>
            <label className="flex items-center gap-4 border border-dashed border-white/10 hover:border-primary/50 rounded-xl p-4 cursor-pointer transition-all duration-200">
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverChange}
                className="hidden"
              />
              {/* Cover preview */}
              {coverPreview ? (
                <img
                  src={coverPreview}
                  alt="Cover preview"
                  className="w-16 h-16 rounded-xl object-cover"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center">
                  <HiPhotograph className="text-text-secondary text-2xl" />
                </div>
              )}
              <div>
                <p className="text-sm text-text-secondary">
                  {coverFile ? coverFile.name : 'Click to upload cover art'}
                </p>
                <p className="text-xs text-text-secondary/50 mt-1">JPG, PNG up to 5MB</p>
              </div>
            </label>
          </div>

          {/* Ownership confirmation checkbox */}
          <div className={`
            flex items-start gap-3 p-4 rounded-xl border
            ${errors.ownership ? 'border-error/30 bg-error/5' : 'border-white/10 bg-white/5'}
          `}>
            <input
              type="checkbox"
              id="ownership"
              name="ownershipConfirmed"
              checked={formData.ownershipConfirmed}
              onChange={handleChange}
              className="mt-0.5 w-4 h-4 accent-purple-500 cursor-pointer"
            />
            <label htmlFor="ownership" className="text-sm text-text-secondary cursor-pointer leading-relaxed">
              I confirm that I own or have the rights to distribute this track.
              I understand that uploading content I don&apos;t own may result in removal.
            </label>
          </div>
          {errors.ownership && <p className="text-xs text-error -mt-4">{errors.ownership}</p>}

          {/* Submit */}
          <Button
            type="submit"
            variant="primary"
            isLoading={uploadMutation.isPending}
            className="w-full"
          >
            <HiUpload size={18} />
            {uploadMutation.isPending ? 'Uploading...' : 'Upload Track'}
          </Button>
        </form>
      </GlassCard>
    </motion.div>
  );
}
