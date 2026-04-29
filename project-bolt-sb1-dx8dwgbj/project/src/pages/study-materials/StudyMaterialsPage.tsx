import React, { useState, useEffect } from 'react';
import { FileText, Video, Download, Star, Search, Filter, BookOpen, Eye } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useNotification } from '../../contexts/NotificationContext';
import api from '../../utils/api';

interface StudyMaterial {
  id: string;
  title: string;
  description: string;
  contentType: string;
  fileUrl: string;
  thumbnailUrl?: string;
  subjectName?: string;
  topicName?: string;
  isFree: boolean;
  downloadCount: number;
  rating: number;
  createdBy: string;
  createdAt: string;
}

const StudyMaterialsPage: React.FC = () => {
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const { addNotification } = useNotification();

  useEffect(() => {
    fetchMaterials();
  }, [selectedType, selectedSubject]);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedType !== 'all') params.append('type', selectedType);
      if (selectedSubject !== 'all') params.append('subject', selectedSubject);
      
      const response = await api.get(`/study-materials?${params.toString()}`);
      setMaterials(response.data.materials || []);
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to fetch study materials'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (materialId: string, title: string) => {
    try {
      const response = await api.get(`/study-materials/${materialId}/download`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', title);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      addNotification({
        type: 'success',
        message: 'Download started successfully'
      });
    } catch (error) {
      addNotification({
        type: 'error',
        message: 'Failed to download material'
      });
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return <FileText className="w-6 h-6 text-red-500" />;
      case 'video':
        return <Video className="w-6 h-6 text-blue-500" />;
      case 'article':
        return <BookOpen className="w-6 h-6 text-green-500" />;
      default:
        return <FileText className="w-6 h-6 text-gray-500" />;
    }
  };

  const filteredMaterials = materials.filter(material =>
    material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    material.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Materials</h1>
          <p className="text-gray-600 mt-1">Access comprehensive study resources</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search materials..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="pdf">PDF Documents</option>
              <option value="video">Videos</option>
              <option value="article">Articles</option>
              <option value="notes">Notes</option>
            </select>
            
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Subjects</option>
              <option value="quantitative">Quantitative Aptitude</option>
              <option value="reasoning">Logical Reasoning</option>
              <option value="english">English Language</option>
              <option value="gk">General Knowledge</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Materials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMaterials.map((material) => (
          <Card key={material.id} className="hover:shadow-lg transition-shadow duration-200">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  {getContentIcon(material.contentType)}
                  <div className="ml-3">
                    <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                      {material.title}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {material.subjectName} {material.topicName && `• ${material.topicName}`}
                    </p>
                  </div>
                </div>
                
                {!material.isFree && (
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
                    Premium
                  </span>
                )}
              </div>

              {material.thumbnailUrl && (
                <div className="mb-4">
                  <img
                    src={material.thumbnailUrl}
                    alt={material.title}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                </div>
              )}

              <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                {material.description}
              </p>

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 mr-1" />
                  <span>{material.rating.toFixed(1)}</span>
                </div>
                
                <div className="flex items-center">
                  <Download className="w-4 h-4 mr-1" />
                  <span>{material.downloadCount} downloads</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => handleDownload(material.id, material.title)}
                  className="flex-1"
                  size="sm"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
                
                {material.contentType === 'video' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(material.fileUrl, '_blank')}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
                <p>By {material.createdBy}</p>
                <p>{new Date(material.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredMaterials.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No materials found</h3>
          <p className="text-gray-600">
            {searchTerm ? 'Try adjusting your search terms' : 'No study materials available yet'}
          </p>
        </div>
      )}
    </div>
  );
};

export default StudyMaterialsPage;