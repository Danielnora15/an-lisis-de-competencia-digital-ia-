import React, { useState } from 'react';
import type { AnalysisData } from '../types';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend, Tooltip } from 'recharts';

// Use globals from CDN
declare const html2canvas: any;
declare const jspdf: any;


interface ResultsDisplayProps {
  analysisData: AnalysisData | null;
  isLoading: boolean;
  brandName: string;
}

const LoadingSpinner: React.FC<{ brandName: string }> = ({ brandName }) => (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-brand-surface rounded-xl shadow-md border border-gray-200">
      <svg className="animate-spin h-12 w-12 text-brand-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <p className="mt-4 text-lg font-semibold text-brand-text-dark">Generando análisis para <span className="text-brand-accent">{brandName}</span>...</p>
      <p className="mt-2 text-brand-text-medium">Esto puede tomar unos momentos. Estamos recopilando y procesando los datos.</p>
    </div>
  );

const InitialState: React.FC = () => (
  <div className="text-center p-8 bg-brand-surface rounded-xl shadow-md border border-gray-200">
    <h2 className="text-2xl font-bold text-brand-text-dark font-display">Listo para analizar</h2>
    <p className="mt-2 text-brand-text-medium max-w-2xl mx-auto">
      Completa el formulario de arriba para obtener un análisis competitivo detallado, incluyendo análisis FODA, presencia digital, comparación con competidores y recomendaciones estratégicas.
    </p>
  </div>
);

const InfoCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-2xl font-bold text-brand-text-dark font-display mb-4">{title}</h3>
        {children}
    </div>
);

const SwotCard: React.FC<{ title: string; items: string[]; color: string; }> = ({ title, items, color }) => (
    <div className={`p-4 rounded-lg ${color}`}>
        <h4 className="font-bold mb-2">{title}</h4>
        <ul className="list-disc list-inside space-y-1 text-sm text-brand-text-medium">
            {items.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
    </div>
);


const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ analysisData, isLoading, brandName }) => {
  const [isExporting, setIsExporting] = useState(false);

  if (isLoading) {
    return <div className="mt-8"><LoadingSpinner brandName={brandName} /></div>;
  }

  if (!analysisData) {
    return <div className="mt-8"><InitialState /></div>;
  }

  const handleExportPDF = () => {
    const input = document.getElementById('report-content');
    if (!input) {
      console.error("Elemento del informe no encontrado");
      return;
    }

    setIsExporting(true);

    html2canvas(input, { 
      scale: 2, // Mejora la calidad de la captura
      useCORS: true,
      logging: false,
      windowWidth: input.scrollWidth,
      windowHeight: input.scrollHeight
    }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jspdf.jsPDF('p', 'mm', 'a4');
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        
        const ratio = imgWidth / pdfWidth;
        const scaledImgHeight = imgHeight / ratio;
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        let heightLeft = scaledImgHeight;
        let position = 0;
        
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, scaledImgHeight);
        heightLeft -= pdfHeight;

        while (heightLeft > 0) {
            position -= pdfHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, scaledImgHeight);
            heightLeft -= pdfHeight;
        }

        pdf.save(`${brandName}-analisis-competitivo.pdf`);
        setIsExporting(false);
      }).catch(err => {
        console.error("Error al exportar a PDF:", err);
        setIsExporting(false);
      });
  };
  
  const { summary, swot, digitalPresence, competitors, recommendations } = analysisData;
  
  const platforms: (keyof typeof competitors[0]['mediaScores'])[] = ['google', 'meta', 'tiktok', 'x', 'programmatic'];
  const platformLabels: { [key in typeof platforms[number]]: string } = {
      google: 'Google',
      meta: 'Meta',
      tiktok: 'TikTok',
      x: 'X',
      programmatic: 'Programática'
  };

  const radarChartData = platforms.map(platform => {
    const platformData: { platform: string; [key: string]: string | number } = { platform: platformLabels[platform] };
    competitors.forEach(competitor => {
        platformData[competitor.name] = competitor.mediaScores[platform];
    });
    return platformData;
  });

  const brandColors = ['#00678F', '#36A89A', '#A2CC4B', '#FB8500', '#E11D48'];

  return (
    <div className="mt-8">
        <div className="flex justify-end mb-4">
            <button
                onClick={handleExportPDF}
                disabled={isExporting}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-accent hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-accent disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
            >
                 {isExporting ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-2 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Exportando...
                    </>
                 ) : 'Exportar a PDF'}
            </button>
        </div>
        <section id="report-content" className="space-y-8 bg-brand-background p-4 sm:p-6">
            <header className="text-center">
                <h2 className="text-3xl font-bold text-brand-primary font-display">Análisis Competitivo para <span className="text-brand-accent">{analysisData.brand}</span></h2>
                <p className="text-lg text-brand-text-medium mt-1">{analysisData.category} en {analysisData.country}</p>
            </header>

            <InfoCard title="Resumen Ejecutivo">
                <p className="text-brand-text-medium">{summary}</p>
            </InfoCard>

            <InfoCard title="Análisis FODA">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <SwotCard title="Fortalezas" items={swot.strengths} color="bg-green-100 text-green-800" />
                    <SwotCard title="Debilidades" items={swot.weaknesses} color="bg-red-100 text-red-800" />
                    <SwotCard title="Oportunidades" items={swot.opportunities} color="bg-blue-100 text-blue-800" />
                    <SwotCard title="Amenazas" items={swot.threats} color="bg-yellow-100 text-yellow-800" />
                </div>
            </InfoCard>

            <InfoCard title="Presencia Digital">
                <div className="space-y-4">
                    <div>
                        <h4 className="font-bold text-brand-text-dark">SEO del Sitio Web</h4>
                        <p className="text-brand-text-medium">{digitalPresence.websiteSEO}</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-brand-text-dark">Redes Sociales</h4>
                        <p className="text-brand-text-medium">{digitalPresence.socialMedia}</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-brand-text-dark">Estrategia de Contenido</h4>
                        <p className="text-brand-text-medium">{digitalPresence.contentStrategy}</p>
                    </div>
                </div>
            </InfoCard>
            
            <InfoCard title="Análisis de Competidores">
                <div className="space-y-6">
                    {competitors.map((competitor, index) => (
                        <div key={index} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                            <h4 className="text-lg font-bold text-brand-secondary">{competitor.name}</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 text-sm">
                                <div>
                                    <h5 className="font-semibold text-green-700">Fortalezas</h5>
                                    <ul className="list-disc list-inside text-brand-text-medium">
                                        {competitor.strengths.map((s, i) => <li key={i}>{s}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h5 className="font-semibold text-red-700">Debilidades</h5>
                                    <ul className="list-disc list-inside text-brand-text-medium">
                                        {competitor.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </InfoCard>

            <InfoCard title="Cobertura Geográfica">
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white text-sm">
                        <thead className="bg-brand-primary text-brand-text-light">
                            <tr>
                                <th className="text-left py-3 px-4 uppercase font-semibold">Competidor</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold">Ubicación Clave</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold">Influencia</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-700">
                            {competitors.flatMap((competitor) =>
                                (competitor.geographicCoverage && competitor.geographicCoverage.length > 0)
                                ? competitor.geographicCoverage.map((geo) => (
                                    <tr key={`${competitor.name}-${geo.location}`} className="border-b border-gray-200 hover:bg-gray-50">
                                        <td className="text-left py-3 px-4 font-medium">{competitor.name}</td>
                                        <td className="text-left py-3 px-4">{geo.location}</td>
                                        <td className="text-left py-3 px-4">{geo.influence}</td>
                                    </tr>
                                ))
                                : (
                                    <tr key={`${competitor.name}-no-geo`} className="border-b border-gray-200 hover:bg-gray-50">
                                        <td className="text-left py-3 px-4 font-medium">{competitor.name}</td>
                                        <td className="text-left py-3 px-4" colSpan={2}>No hay datos geográficos disponibles.</td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            </InfoCard>

            <InfoCard title="Presencia en Redes Sociales de Competidores">
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white text-sm">
                        <thead className="bg-brand-primary text-brand-text-light">
                            <tr>
                                <th className="text-left py-3 px-4 uppercase font-semibold">Competidor</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold">Plataforma</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold">Seguidores</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold">Engagement</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-700">
                            {competitors.flatMap((competitor) => 
                                competitor.socialMediaPresence.map((social) => (
                                    <tr key={`${competitor.name}-${social.platform}`} className="border-b border-gray-200 hover:bg-gray-50">
                                        <td className="text-left py-3 px-4 font-medium">{competitor.name}</td>
                                        <td className="text-left py-3 px-4">{social.platform}</td>
                                        <td className="text-left py-3 px-4">{social.followers}</td>
                                        <td className="text-left py-3 px-4">{social.engagement}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </InfoCard>

            <InfoCard title="Visualización de Presencia en Medios">
                <div style={{ width: '100%', height: 400 }}>
                    <ResponsiveContainer>
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarChartData} isAnimationActive={false}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="platform" />
                            <Tooltip />
                            <Legend />
                            {competitors.map((competitor, index) => (
                                <Radar 
                                    key={competitor.name} 
                                    name={competitor.name} 
                                    dataKey={competitor.name} 
                                    stroke={brandColors[index % brandColors.length]} 
                                    fill={brandColors[index % brandColors.length]} 
                                    fillOpacity={0.6} 
                                />
                            ))}
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </InfoCard>

            <InfoCard title="Recomendaciones Estratégicas">
                <ul className="list-disc list-inside space-y-2 text-brand-text-medium">
                    {recommendations.map((rec, index) => <li key={index}>{rec}</li>)}
                </ul>
            </InfoCard>
        </section>
    </div>
  );
};

export default ResultsDisplay;
