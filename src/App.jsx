import React, { useState } from 'react';
import { Search, FileText, Users, Shield, Calculator, BookOpen, CheckCircle, Building2 } from 'lucide-react';

const mockDocuments = [
  {
    id: 'BID_2023_001',
    type: '入札要領',
    title: '福島県橋梁補修工事 入札要領',
    year: 2023,
    location: '福島県',
    projectType: '橋梁補修',
    budget: '75,000,000',
    outcome: '受注',
    content: '橋梁の耐震補強および塗装改修工事。総延長350m、RC構造。要求工期：6ヶ月。',
    compliance: ['公共工事標準仕様書', '道路橋示方書', '建設業許可(土木一式)']
  },
  {
    id: 'BID_2023_007',
    type: '入札要領',
    title: '宮城県トンネル防水工事 入札要領',
    year: 2023,
    location: '宮城県',
    projectType: 'トンネル防水',
    budget: '120,000,000',
    outcome: '受注',
    content: 'トンネル覆工の防水工事。延長1.2km、吹付けコンクリート構造。特殊防水シート使用。',
    compliance: ['トンネル標準示方書', '防水工法マニュアル', '建設業許可(とび・土工)']
  },
  {
    id: 'SUB_2024_045',
    type: '協力業者情報',
    title: '株式会社東北防水工業',
    specialty: 'トンネル防水',
    location: '福島県',
    rating: 4.5,
    projects: 23,
    certifications: ['建設業許可(防水工事)', 'ISO 9001', '技能士在籍'],
    expiryDate: '2026-03-31',
    safetyRecord: '無事故継続800日'
  },
  {
    id: 'SUB_2024_067',
    type: '協力業者情報',
    title: '山形建設協同組合',
    specialty: '橋梁補修',
    location: '山形県',
    rating: 4.2,
    projects: 45,
    certifications: ['建設業許可(土木一式)', '溶接技能者在籍'],
    expiryDate: '2025-12-15',
    safetyRecord: '無事故継続450日'
  },
  {
    id: 'REG_2024_001',
    type: '法規制情報',
    title: '公共工事における足場の安全基準',
    category: '労働安全衛生',
    source: '国土交通省',
    content: '足場の組立て・解体時の墜落防止措置、手すり高さ85cm以上、中桟設置必須。',
    lastUpdated: '2024-04-01'
  }
];

const RAGDemo = () => {
  const [selectedModule, setSelectedModule] = useState('bidding');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const modules = [
    { id: 'bidding', name: '入札支援', icon: FileText, color: 'blue' },
    { id: 'subcontractor', name: '協力業者管理', icon: Users, color: 'green' },
    { id: 'knowledge', name: '技術ナレッジ', icon: BookOpen, color: 'purple' },
    { id: 'compliance', name: '法規制チェック', icon: Shield, color: 'red' },
    { id: 'financial', name: '財務分析', icon: Calculator, color: 'yellow' },
  ];

  const sampleQueries = {
    bidding: [
      '過去5年間の橋梁補修の入札事例を表示',
      'この入札に必要な提出書類リストを抽出',
      '類似予算規模での勝率が高い提案アプローチ'
    ],
    subcontractor: [
      '福島県でトンネル防水工事の実績がある協力業者',
      '建設業許可の有効期限が6ヶ月以内の業者リスト',
      '安全記録が優良な橋梁工事業者'
    ],
    knowledge: [
      'プロジェクトAで使用した地盤改良工法',
      '足場安全基準の最新要件',
      'トンネル防水の施工手順書'
    ],
    compliance: [
      '東京都の公共工事でのJV最低条件',
      '労働安全衛生法の足場要件',
      '建設業法の変更許可申請手続き'
    ],
    financial: [
      '過去のプロジェクトの原価データ検索',
      '類似工事の積算単価比較',
      '請負契約のリスク条項分析'
    ]
  };

  const generateSummary = (queryText, docs) => {
    if (docs.length === 0) return '関連する文書が見つかりませんでした。';
    
    if (selectedModule === 'bidding') {
      return `${docs.length}件の類似入札案件を発見しました。平均予算: ¥${Math.round(docs.reduce((sum, d) => sum + parseInt(d.budget || 0), 0) / docs.length).toLocaleString()}、受注率: ${Math.round(docs.filter(d => d.outcome === '受注').length / docs.length * 100)}%`;
    } else if (selectedModule === 'subcontractor') {
      return `${docs.length}社の適格協力業者を発見しました。平均評価: ${(docs.reduce((sum, d) => sum + (d.rating || 0), 0) / docs.length).toFixed(1)}、総プロジェクト実績: ${docs.reduce((sum, d) => sum + (d.projects || 0), 0)}件`;
    } else if (selectedModule === 'compliance') {
      return `${docs.length}件の関連規制情報を発見しました。最新更新: ${docs[0]?.lastUpdated || '2024年'}`;
    }
    return `${docs.length}件の関連文書を発見しました。`;
  };

  const simulateRAGQuery = (queryText) => {
    setLoading(true);
    
    setTimeout(() => {
      let searchResults = [];
      
      if (selectedModule === 'bidding' && queryText.includes('橋梁')) {
        searchResults = mockDocuments.filter(d => d.type === '入札要領' && d.projectType === '橋梁補修');
      } else if (selectedModule === 'subcontractor' && queryText.includes('トンネル')) {
        searchResults = mockDocuments.filter(d => d.type === '協力業者情報' && d.specialty.includes('トンネル'));
      } else if (selectedModule === 'compliance' && queryText.includes('足場')) {
        searchResults = mockDocuments.filter(d => d.type === '法規制情報');
      } else {
        searchResults = mockDocuments.slice(0, 3);
      }

      setResults({
        query: queryText,
        documents: searchResults,
        summary: generateSummary(queryText, searchResults),
        processingTime: (Math.random() * 1.5 + 0.5).toFixed(2)
      });
      setLoading(false);
    }, 1200);
  };

  const handleSearch = () => {
    if (query.trim()) {
      simulateRAGQuery(query);
    }
  };

  const handleSampleQuery = (sampleQuery) => {
    setQuery(sampleQuery);
    simulateRAGQuery(sampleQuery);
  };

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
      green: 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100',
      purple: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100',
      red: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
      yellow: 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100',
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto p-6">
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="w-10 h-10 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">建設コンサルタント RAG システム</h1>
          </div>
          <p className="text-gray-600 ml-13">Construction Consulting RAG System - Interactive Demo</p>
        </div>

        <div className="grid grid-cols-5 gap-4 mb-6">
          {modules.map((module) => {
            const Icon = module.icon;
            const isActive = selectedModule === module.id;
            return (
              <button
                key={module.id}
                onClick={() => setSelectedModule(module.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  isActive 
                    ? getColorClasses(module.color).replace('hover:bg', 'bg')
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <Icon className={`w-6 h-6 mx-auto mb-2 ${isActive ? '' : 'text-gray-400'}`} />
                <div className={`text-sm font-medium ${isActive ? '' : 'text-gray-600'}`}>
                  {module.name}
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex gap-3 mb-4">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="質問を入力してください..."
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 flex items-center gap-2"
            >
              <Search className="w-5 h-5" />
              検索
            </button>
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">サンプルクエリ:</p>
            <div className="flex flex-wrap gap-2">
              {sampleQueries[selectedModule].map((sq, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSampleQuery(sq)}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                >
                  {sq}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading && (
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">文書を検索中...</p>
          </div>
        )}

        {results && !loading && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl shadow-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">検索結果</h3>
                  <p className="text-gray-700">{results.summary}</p>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">処理時間</div>
                  <div className="text-2xl font-bold text-blue-600">{results.processingTime}秒</div>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              {results.documents.map((doc) => (
                <div key={doc.id} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                          {doc.type}
                        </span>
                        {doc.outcome === '受注' && (
                          <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            受注
                          </span>
                        )}
                        {doc.rating && (
                          <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
                            ★ {doc.rating}
                          </span>
                        )}
                      </div>
                      <h4 className="text-xl font-bold text-gray-800 mb-2">{doc.title}</h4>
                      <p className="text-gray-600 mb-3">{doc.content}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-100">
                    {doc.location && (
                      <div>
                        <div className="text-xs text-gray-500">場所</div>
                        <div className="text-sm font-medium text-gray-800">{doc.location}</div>
                      </div>
                    )}
                    {doc.budget && (
                      <div>
                        <div className="text-xs text-gray-500">予算</div>
                        <div className="text-sm font-medium text-gray-800">¥{parseInt(doc.budget).toLocaleString()}</div>
                      </div>
                    )}
                    {doc.year && (
                      <div>
                        <div className="text-xs text-gray-500">年度</div>
                        <div className="text-sm font-medium text-gray-800">{doc.year}</div>
                      </div>
                    )}
                    {doc.projects && (
                      <div>
                        <div className="text-xs text-gray-500">実績</div>
                        <div className="text-sm font-medium text-gray-800">{doc.projects}件</div>
                      </div>
                    )}
                    {doc.safetyRecord && (
                      <div className="col-span-2">
                        <div className="text-xs text-gray-500">安全記録</div>
                        <div className="text-sm font-medium text-green-700">{doc.safetyRecord}</div>
                      </div>
                    )}
                  </div>

                  {doc.compliance && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="text-xs text-gray-500 mb-2">コンプライアンス要件</div>
                      <div className="flex flex-wrap gap-2">
                        {doc.compliance.map((c, idx) => (
                          <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {doc.certifications && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <div className="text-xs text-gray-500 mb-2">資格・認証</div>
                      <div className="flex flex-wrap gap-2">
                        {doc.certifications.map((cert, idx) => (
                          <span key={idx} className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            {cert}
                          </span>
                        ))}
                      </div>
                      {doc.expiryDate && (
                        <div className="mt-2 text-xs text-gray-600">
                          有効期限: {doc.expiryDate}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {!results && !loading && (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">検索を開始してください</h3>
            <p className="text-gray-500">上記のサンプルクエリをクリックするか、独自の質問を入力してください</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RAGDemo;