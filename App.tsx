import React, { useState, useEffect, useRef } from 'react';
import { 
  Home, 
  Package, 
  Plus, 
  ClipboardCheck, 
  ChevronRight, 
  Search, 
  BarChart2, 
  Box, 
  Download,
  History,
  ArrowLeft,
  Calendar,
  PenTool,
  AlertTriangle,
  TrendingUp,
  Tag,
  Wallet,
  DollarSign
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Product, InventoryBatch, LocationType, StockTransaction, TransactionType } from './types';
import { Card, Button, Input, Header, SegmentedControl } from './components/UIComponents';

// --- Helper Functions ---

const getStartOfPeriod = (period: 'DAILY' | 'WEEKLY' | 'MONTHLY'): Date => {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  
  if (period === 'WEEKLY') {
    const day = start.getDay() || 7;
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);
  } else if (period === 'MONTHLY') {
    start.setDate(1);
  }
  return start;
};

// Prevent invalid characters for number inputs (e, -, +)
const preventInvalidNumberInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (['e', 'E', '+', '-', '.'].includes(e.key)) {
    e.preventDefault();
  }
};

const preventInvalidPriceInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (['e', 'E', '-', '+'].includes(e.key)) {
    e.preventDefault();
  }
};

// --- Components for Specific Views ---

// 1. Dashboard / Home View
const DashboardView: React.FC<{ 
  inventory: InventoryBatch[]; 
  products: Product[];
  transactions: StockTransaction[];
  onNavigate: (view: string) => void 
}> = ({ inventory, products, transactions, onNavigate }) => {
  
  const totalItems = inventory.reduce((acc, curr) => acc + curr.quantity, 0);
  
  const getFinancialStats = () => {
    const startOfToday = getStartOfPeriod('DAILY');
    const startOfWeek = getStartOfPeriod('WEEKLY');
    const startOfMonth = getStartOfPeriod('MONTHLY');

    const stats = {
      today: { revenue: 0, profit: 0 },
      week: { revenue: 0, profit: 0 },
      month: { revenue: 0, profit: 0 }
    };

    transactions.forEach(t => {
      if (t.type === TransactionType.OUTBOUND) {
        const tDate = new Date(t.timestamp);
        const prod = products.find(p => p.id === t.productId);
        
        if (prod) {
          const revenue = t.quantity * (prod.sellingPrice || 0);
          const profit = t.quantity * ((prod.sellingPrice || 0) - (prod.costPrice || 0));

          if (tDate >= startOfToday) {
            stats.today.revenue += revenue;
            stats.today.profit += profit;
          }
          if (tDate >= startOfWeek) {
            stats.week.revenue += revenue;
            stats.week.profit += profit;
          }
          if (tDate >= startOfMonth) {
            stats.month.revenue += revenue;
            stats.month.profit += profit;
          }
        }
      }
    });

    return stats;
  };

  const getBestCategoryMonth = () => {
    const now = new Date();
    const sales: Record<string, number> = {};
    
    transactions.forEach(t => {
      const d = new Date(t.timestamp);
      if (t.type === TransactionType.OUTBOUND && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) {
        const prod = products.find(p => p.id === t.productId);
        if (prod) {
          sales[prod.category] = (sales[prod.category] || 0) + t.quantity;
        }
      }
    });

    const bestCat = Object.keys(sales).reduce((a, b) => sales[a] > sales[b] ? a : b, '');
    return bestCat ? { name: bestCat, count: sales[bestCat] } : null;
  };

  const financials = getFinancialStats();
  const bestCategory = getBestCategoryMonth();

  const FinancialRow = ({ label, profit, revenue }: { label: string, profit: number, revenue: number }) => (
    <div className="flex justify-between items-center py-2 border-b border-white/10 last:border-0">
      <div className="text-[13px] font-medium opacity-80">{label}</div>
      <div className="text-right">
        <div className="text-[15px] font-bold flex items-center justify-end gap-1.5">
           <span className="text-[9px] font-medium opacity-60 bg-white/20 px-1 rounded-[4px]">利润</span>
           ¥{profit.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}
        </div>
        <div className="text-[10px] opacity-60">
           销 ¥{revenue.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}
        </div>
      </div>
    </div>
  );

  return (
    <div className="pb-32 animate-fade-in">
      <Header title="概览" transparent />
      
      <div className="px-5 space-y-5 mt-1">
        
        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Financial Stats Card */}
          <Card className="col-span-1 bg-gradient-to-br from-[#5856D6] to-[#3634A3] text-white border-none relative overflow-hidden flex flex-col p-4 h-[200px]">
             <div className="flex items-center gap-2 mb-2 opacity-90">
               <div className="bg-white/20 p-1.5 rounded-lg backdrop-blur-sm">
                 <Wallet size={16} />
               </div>
               <span className="text-[11px] font-bold uppercase tracking-wider opacity-80">经营数据</span>
             </div>
             
             <div className="flex-1 flex flex-col justify-end gap-0.5">
                <FinancialRow label="今日" profit={financials.today.profit} revenue={financials.today.revenue} />
                <FinancialRow label="本周" profit={financials.week.profit} revenue={financials.week.revenue} />
                <FinancialRow label="本月" profit={financials.month.profit} revenue={financials.month.revenue} />
             </div>
          </Card>

          {/* Best Category Card */}
          <Card className="col-span-1 bg-gradient-to-br from-[#FF9500] to-[#FF2D55] text-white border-none relative overflow-hidden h-[200px] p-4">
             <div className="absolute -top-6 -right-6 p-4 opacity-[0.15]">
               <Tag size={120} />
             </div>
             <div className="relative z-10 flex flex-col h-full justify-between">
               <div className="flex items-center gap-1 opacity-90 text-[10px] font-bold uppercase tracking-wider bg-black/10 w-fit px-2 py-1 rounded-md backdrop-blur-md">
                 本月热销
               </div>
               <div className="flex-1 flex flex-col justify-center items-center text-center">
                 {bestCategory ? (
                   <>
                    <div className="text-2xl font-bold break-words leading-tight drop-shadow-sm">{bestCategory.name}</div>
                    <div className="text-[12px] font-medium mt-2 bg-white/25 backdrop-blur-sm inline-block px-2.5 py-1 rounded-full shadow-sm border border-white/20">
                      售出 {bestCategory.count} 件
                    </div>
                   </>
                 ) : (
                   <div className="text-[13px] opacity-80">暂无数据</div>
                 )}
               </div>
             </div>
          </Card>
        </div>

        <div>
          <h2 className="text-[20px] font-bold mb-3 text-gray-900 tracking-tight">快捷操作</h2>
          <div className="space-y-3">
             <Card onClick={() => onNavigate('add')} className="flex items-center gap-4 p-4 active:scale-[0.98] transition-transform">
                <div className="bg-[#007AFF]/10 p-3 rounded-full text-[#007AFF]">
                  <Plus size={24} />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-[16px] text-gray-900">商品入库</div>
                  <div className="text-gray-500 text-[13px] mt-0.5">录入新货或补充现有库存</div>
                </div>
                <ChevronRight className="text-gray-300" size={20} />
             </Card>
             <Card onClick={() => onNavigate('daily')} className="flex items-center gap-4 p-4 active:scale-[0.98] transition-transform">
                <div className="bg-[#34C759]/10 p-3 rounded-full text-[#34C759]">
                  <ClipboardCheck size={24} />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-[16px] text-gray-900">每日盘点</div>
                  <div className="text-gray-500 text-[13px] mt-0.5">分货架与库房快速核对</div>
                </div>
                <ChevronRight className="text-gray-300" size={20} />
             </Card>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-end mb-3 px-1">
            <h2 className="text-[20px] font-bold text-gray-900 tracking-tight">库存预警</h2>
            <span className="text-[12px] font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md">总计 {totalItems} 件</span>
          </div>
          {inventory.filter(i => i.quantity < 10).length === 0 ? (
            <div className="text-gray-400 text-[14px] bg-white p-6 rounded-[18px] shadow-sm border border-dashed border-gray-200 text-center">
              🎉 当前库存充足
            </div>
          ) : (
            <div className="space-y-3">
              {inventory.filter(i => i.quantity < 10).slice(0, 3).map(batch => {
                const prod = products.find(p => p.id === batch.productId);
                return (
                  <Card key={batch.id} className="flex justify-between items-center py-3.5 px-4">
                    <div className="flex gap-3 items-center">
                       {prod?.imageUrl ? (
                         <img src={prod.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover bg-gray-100 border border-black/5" />
                       ) : (
                         <div className="w-10 h-10 rounded-lg bg-gray-100 border border-black/5" />
                       )}
                       <div>
                         <div className="font-semibold text-[15px] text-gray-900">{prod?.name || '未知商品'}</div>
                         <div className="text-[12px] text-gray-500 mt-0.5">{batch.locationName} • {batch.locationType === LocationType.SHELF ? '货架' : '库房'}</div>
                       </div>
                    </div>
                    <div className="text-[#FF3B30] font-bold bg-[#FF3B30]/10 px-2.5 py-1 rounded-[8px] text-[12px]">
                      剩 {batch.quantity}
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// 2. Inventory List View
const InventoryView: React.FC<{ 
  inventory: InventoryBatch[]; 
  products: Product[]; 
}> = ({ inventory, products }) => {
  const [filter, setFilter] = useState<'ALL' | 'SHELF' | 'WAREHOUSE'>('ALL');
  const [search, setSearch] = useState('');

  const filtered = inventory.filter(item => {
    const prod = products.find(p => p.id === item.productId);
    const matchesLoc = filter === 'ALL' || item.locationType === filter;
    const matchesSearch = prod?.name.toLowerCase().includes(search.toLowerCase()) || 
                          item.locationName.toLowerCase().includes(search.toLowerCase());
    return matchesLoc && matchesSearch;
  });

  return (
    <div className="pb-32 h-full flex flex-col">
      <Header title="库存列表" />
      <div className="px-5 mb-4 space-y-3 sticky top-[100px] z-20 bg-[#F2F2F7] pb-2 backdrop-blur-sm bg-opacity-95">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="搜索商品..." 
            className="w-full pl-10 pr-4 py-2.5 bg-[#E3E3E8] rounded-[10px] outline-none text-[15px] placeholder-gray-500 focus:bg-white focus:ring-2 focus:ring-[#007AFF]/20 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <SegmentedControl 
          options={[
            { label: '全部', value: 'ALL' },
            { label: '货架', value: 'SHELF' },
            { label: '库房', value: 'WAREHOUSE' },
          ]}
          value={filter}
          onChange={(v) => setFilter(v as any)}
        />
      </div>

      <div className="px-5 space-y-3 overflow-y-auto flex-1 pb-safe">
        {filtered.length === 0 && (
          <div className="text-center py-20 text-gray-400 text-[15px]">未找到相关商品</div>
        )}
        {filtered.map(batch => {
          const prod = products.find(p => p.id === batch.productId);
          return (
            <Card key={batch.id} className="active:scale-[0.98] py-3.5 px-4">
              <div className="flex justify-between items-start">
                <div className="flex gap-3.5">
                  {prod?.imageUrl ? (
                      <img src={prod.imageUrl} alt="" className="w-[52px] h-[52px] rounded-[10px] object-cover bg-gray-50 border border-black/5" />
                    ) : (
                      <div className="w-[52px] h-[52px] rounded-[10px] bg-gray-100 flex items-center justify-center text-gray-300 border border-black/5"><Box size={20}/></div>
                  )}
                  <div>
                    <h3 className="font-semibold text-[16px] text-gray-900 leading-tight">{prod?.name}</h3>
                    <div className="flex items-center gap-1.5 text-[12px] text-gray-500 mt-1">
                      <span className={`px-1.5 py-0.5 rounded-[4px] font-bold text-[9px] uppercase tracking-wide ${batch.locationType === 'SHELF' ? 'bg-blue-50 text-[#007AFF]' : 'bg-orange-50 text-orange-600'}`}>
                        {batch.locationType === LocationType.SHELF ? '货架' : '库房'}
                      </span>
                      <span>{batch.locationName}</span>
                    </div>
                    {/* Price Display */}
                    <div className="text-[12px] text-gray-500 mt-1 font-medium flex items-center">
                      <span className="text-gray-400 mr-1 text-[10px]">进</span>¥{prod?.costPrice || '-'} 
                      <span className="mx-1.5 text-gray-300">|</span>
                      <span className="text-gray-400 mr-1 text-[10px]">售</span><span className="text-[#007AFF] font-bold">¥{prod?.sellingPrice || '-'}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[20px] font-semibold text-gray-900 tabular-nums">{batch.quantity}</div>
                  <div className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">{prod?.unitType === 'box' ? '箱' : '件'}</div>
                </div>
              </div>
              <div className="text-[10px] text-gray-400 mt-2.5 pt-2 border-t border-gray-100 flex justify-between px-0.5">
                <span>有效期至: {batch.expiryDate}</span>
                {batch.locationType === LocationType.WAREHOUSE && prod?.boxSize && (
                  <span className="text-orange-600 font-medium">规格: {prod.boxSize}件/箱</span>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

// 3. Add Stock View
const AddStockView: React.FC<{ 
  products: Product[];
  transactions: StockTransaction[];
  onSaveNew: (product: Product, batch: InventoryBatch) => void;
  onSaveExisting: (batch: InventoryBatch, boxSize?: number) => void;
  onCancel: () => void;
}> = ({ products, transactions, onSaveNew, onSaveExisting, onCancel }) => {
  const [subView, setSubView] = useState<'list' | 'new_form' | 'existing_form' | 'history'>('list');
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // New Product State
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');

  // Batch Form State
  const [expiry, setExpiry] = useState('');
  const [quantity, setQuantity] = useState('');
  const [locationType, setLocationType] = useState<LocationType>(LocationType.SHELF);
  const [locationName, setLocationName] = useState('');
  const [boxSize, setBoxSize] = useState<string>('');

  // Predefined Categories
  const CATEGORIES = ['饮料', '零食', '面包', '生鲜', '调味品', '日用品', '酒水', '冷冻', '其他'];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = async () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const isQuantityValid = parseInt(quantity) > 0;

  const submitNewProduct = () => {
    if (!newName || !quantity || !newCategory || !isQuantityValid) return;
    const newProduct: Product = {
      id: uuidv4(),
      name: newName,
      category: newCategory,
      imageUrl: image || undefined,
      unitType: 'piece', 
      boxSize: boxSize ? parseInt(boxSize) : undefined,
      costPrice: costPrice ? parseFloat(costPrice) : undefined,
      sellingPrice: sellingPrice ? parseFloat(sellingPrice) : undefined
    };
    const newBatch: InventoryBatch = {
      id: uuidv4(),
      productId: newProduct.id,
      batchNumber: uuidv4().slice(0, 8).toUpperCase(),
      expiryDate: expiry || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      locationType,
      locationName,
      quantity: parseInt(quantity),
      lastCounted: new Date().toISOString()
    };
    onSaveNew(newProduct, newBatch);
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setExpiry('');
    setQuantity('');
    setLocationType(LocationType.SHELF);
    setLocationName('');
    setBoxSize(product.boxSize ? product.boxSize.toString() : '');
    setSubView('existing_form');
  };

  const submitExistingBatch = () => {
    if (!selectedProduct || !quantity || !isQuantityValid) return;
    const newBatch: InventoryBatch = {
      id: uuidv4(),
      productId: selectedProduct.id,
      batchNumber: uuidv4().slice(0, 8).toUpperCase(),
      expiryDate: expiry || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      locationType,
      locationName,
      quantity: parseInt(quantity),
      lastCounted: new Date().toISOString()
    };
    onSaveExisting(newBatch, boxSize ? parseInt(boxSize) : undefined);
  };

  if (subView === 'history') {
    const inboundTx = transactions
      .filter(t => t.type === TransactionType.INBOUND)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return (
      <div className="pb-32 animate-fade-in flex flex-col h-full bg-[#F2F2F7]">
        <Header 
          title="入库记录" 
          action={<Button variant="ghost" onClick={() => setSubView('list')}><ArrowLeft size={20} /> 返回</Button>} 
        />
        <div className="flex-1 overflow-y-auto px-5 space-y-3 mt-1">
          {inboundTx.length === 0 ? (
            <div className="text-center text-gray-400 mt-10">暂无入库记录</div>
          ) : (
            inboundTx.map(tx => {
              const prod = products.find(p => p.id === tx.productId);
              return (
                <Card key={tx.id} className="flex justify-between items-center py-3.5 px-4">
                  <div>
                    <div className="font-semibold text-gray-900 text-[15px]">{prod?.name || '未知商品'}</div>
                    <div className="text-[11px] text-gray-400 flex items-center gap-1 mt-1 font-medium">
                      <Calendar size={10}/> {new Date(tx.timestamp).toLocaleString('zh-CN')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-green-600 font-bold text-[17px]">+{tx.quantity}</div>
                    <div className="text-[10px] text-gray-400 uppercase tracking-wide">入库</div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (subView === 'new_form' || subView === 'existing_form') {
    const isNew = subView === 'new_form';
    const prodName = isNew ? newName : selectedProduct?.name;
    const prodImg = isNew ? image : selectedProduct?.imageUrl;

    return (
      <div className="pb-32 animate-fade-in bg-[#F2F2F7] h-full overflow-y-auto">
        <Header 
          title={isNew ? "录入新商品" : "补充库存"} 
          action={<Button variant="ghost" onClick={() => setSubView('list')} className="!text-[#007AFF]">取消</Button>} 
        />
        
        <div className="px-5 space-y-6 mt-1 pb-20">
          <div className="flex gap-4 items-start">
            <div 
              onClick={() => isNew && fileInputRef.current?.click()}
              className={`w-24 h-24 rounded-[18px] border border-gray-200 flex items-center justify-center overflow-hidden relative shadow-sm ${isNew ? 'bg-white cursor-pointer active:opacity-80' : 'bg-white'}`}
            >
              {prodImg ? (
                <img src={prodImg} className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center text-gray-400">
                  <Box size={24} strokeWidth={1.5} />
                  {isNew && <span className="text-[10px] mt-1 font-medium">上传</span>}
                </div>
              )}
              {isNew && <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />}
            </div>
            
            <div className="flex-1 pt-0.5">
               {isNew ? (
                 <>
                  <Input 
                    placeholder="商品名称" 
                    value={newName} 
                    onChange={e => setNewName(e.target.value)} 
                    className="font-bold mb-2 !text-[18px] !py-2 !px-0 !bg-transparent !rounded-none border-b !border-gray-200 focus:!ring-0"
                    wrapperClassName="mb-2"
                  />
                  {/* Category Chips */}
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(cat => (
                      <button
                        key={cat}
                        onClick={() => setNewCategory(cat)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${newCategory === cat ? 'bg-[#007AFF] text-white shadow-sm' : 'bg-white text-gray-500 border border-gray-100'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                 </>
               ) : (
                 <div>
                   <h2 className="text-[20px] font-bold text-gray-900 leading-tight">{prodName}</h2>
                   <div className="text-gray-500 font-medium text-[13px] mt-1.5 bg-gray-200 inline-block px-2 py-0.5 rounded-md">{selectedProduct?.category}</div>
                 </div>
               )}
            </div>
          </div>
          
          {isNew && (
            <div className="bg-white p-5 rounded-[18px] shadow-sm space-y-4">
              <h3 className="font-bold text-gray-900 text-[14px] mb-1 flex items-center gap-1.5">
                <DollarSign size={14} className="text-green-600"/> 价格设定
              </h3>
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input 
                    label="进货成本" 
                    type="number"
                    placeholder="0.00"
                    value={costPrice}
                    onKeyDown={preventInvalidPriceInput}
                    onChange={e => setCostPrice(e.target.value)}
                    wrapperClassName="mb-0"
                  />
                </div>
                <div className="flex-1">
                  <Input 
                    label="零售价格" 
                    type="number"
                    placeholder="0.00"
                    value={sellingPrice}
                    onKeyDown={preventInvalidPriceInput}
                    onChange={e => setSellingPrice(e.target.value)}
                    className="text-[#007AFF] font-bold"
                    wrapperClassName="mb-0"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
             <h3 className="font-bold text-[16px] text-gray-900 ml-1">库存与位置</h3>
             
             {/* Unified Card for Layout Stability - Using flex-col and manual spacing instead of space-y for better control */}
             <div className="bg-white p-5 rounded-[18px] shadow-sm flex flex-col gap-5">
               <div>
                  <label className="text-[11px] font-semibold text-gray-400 mb-2.5 block ml-1">存放位置类型</label>
                  <SegmentedControl 
                    options={[{label: '货架 (销售)', value: LocationType.SHELF}, {label: '库房 (存储)', value: LocationType.WAREHOUSE}]}
                    value={locationType}
                    onChange={v => setLocationType(v as LocationType)}
                  />
               </div>
               
               <Input 
                 label="详细位置" 
                 placeholder={locationType === LocationType.SHELF ? "例如: A区 3号货架" : "例如: 1号仓库 B排"}
                 value={locationName}
                 onChange={e => setLocationName(e.target.value)}
                 wrapperClassName="mb-0"
               />

               {/* Box Size - Conditionally rendered */}
               {locationType === LocationType.WAREHOUSE && (
                 <div className="pt-1">
                   <Input 
                      label="每箱规格 (件/箱)" 
                      type="number"
                      min="1"
                      onKeyDown={preventInvalidNumberInput}
                      placeholder="例如: 24" 
                      value={boxSize}
                      onChange={e => setBoxSize(e.target.value)}
                      className="border-orange-200 bg-orange-50/50 focus:bg-white text-orange-700"
                      wrapperClassName="mb-1"
                   />
                   <p className="text-[10px] text-orange-400 ml-1 mt-1">用于货架补货时自动换算扣减库房库存</p>
                 </div>
               )}

               <div className="pt-2 border-t border-gray-100 flex gap-4">
                 <div className="flex-1">
                    <Input 
                      label="入库数量" 
                      type="number" 
                      min="1"
                      step="1"
                      onKeyDown={preventInvalidNumberInput}
                      placeholder="0" 
                      value={quantity}
                      onChange={e => setQuantity(e.target.value)}
                      className="text-[18px] font-bold text-[#007AFF]"
                      wrapperClassName="mb-0"
                    />
                 </div>
                 <div className="flex-1">
                    <Input 
                      label="有效期 (可选)" 
                      type="date" 
                      value={expiry}
                      onChange={e => setExpiry(e.target.value)}
                      wrapperClassName="mb-0"
                    />
                 </div>
               </div>
             </div>

          </div>

          <Button 
            onClick={isNew ? submitNewProduct : submitExistingBatch} 
            disabled={!prodName || !quantity || !isQuantityValid || (isNew && !newCategory)} 
            className="!py-3.5 shadow-lg shadow-blue-200 mt-2"
          >
            {isNew ? '确认录入并入库' : '确认补充库存'}
          </Button>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="pb-32 animate-fade-in flex flex-col h-full bg-[#F2F2F7]">
      <Header 
        title="入库管理" 
        leftAction={
          <Button variant="ghost" onClick={onCancel} className="!text-[#007AFF] !justify-start !px-0 !w-auto">
            <ArrowLeft size={22} />
          </Button>
        }
        action={
          <Button variant="ghost" onClick={() => setSubView('history')} className="text-[14px] font-medium flex gap-1 items-center !w-auto px-1">
            <History size={16} /> 记录
          </Button>
        } 
      />
      
      <div className="px-5 mb-2">
        <div className="relative mb-5">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="搜索已有商品..." 
            className="w-full pl-10 pr-4 py-2.5 bg-[#E3E3E8] rounded-[10px] outline-none text-[15px] focus:ring-2 focus:ring-[#007AFF]/20 transition-all placeholder-gray-500 focus:bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button 
          onClick={() => setSubView('new_form')}
          className="w-full bg-white text-[#007AFF] rounded-[16px] p-4 flex items-center justify-center gap-3 active:scale-95 transition-all mb-6 shadow-sm border border-dashed border-blue-200"
        >
          <div className="bg-blue-50 p-2.5 rounded-full">
            <PenTool size={20} />
          </div>
          <div className="text-left">
            <div className="font-bold text-[16px]">录入新商品</div>
            <div className="text-[12px] opacity-70 text-gray-500">手动建立新商品档案</div>
          </div>
        </button>

        <h3 className="font-bold text-gray-900 mb-2 ml-1 text-[16px]">选择商品补充库存</h3>
      </div>

      <div className="flex-1 overflow-y-auto px-5 space-y-3 pb-24">
        {filteredProducts.length === 0 ? (
          <div className="text-center text-gray-400 mt-10 text-[14px]">
            {search ? '未找到匹配商品' : '点击上方卡片录入第一个商品'}
          </div>
        ) : (
          filteredProducts.map(prod => (
            <Card key={prod.id} onClick={() => handleSelectProduct(prod)} className="flex items-center gap-4 p-3.5 active:scale-[0.98]">
              {prod.imageUrl ? (
                <img src={prod.imageUrl} className="w-12 h-12 rounded-[10px] object-cover bg-gray-50 border border-black/5" />
              ) : (
                <div className="w-12 h-12 rounded-[10px] bg-gray-100 flex items-center justify-center text-gray-300 border border-black/5">
                  <Box size={20}/>
                </div>
              )}
              <div className="flex-1">
                <div className="font-semibold text-[15px] text-gray-900">{prod.name}</div>
                <div className="text-[12px] text-gray-500 mt-0.5">{prod.category}</div>
              </div>
              <ChevronRight className="text-gray-300" size={18} />
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

// 4. Daily Count View
const DailyCountView: React.FC<{ 
  inventory: InventoryBatch[]; 
  products: Product[];
  onUpdateCount: (batchId: string, newCount: number) => void; 
}> = ({ inventory, products, onUpdateCount }) => {
  const [activeBatch, setActiveBatch] = useState<string | null>(null);
  const [tempCount, setTempCount] = useState<string>('');
  const [countFilter, setCountFilter] = useState<LocationType>(LocationType.SHELF);

  const handleUpdate = (batchId: string) => {
    if (tempCount !== '') {
       onUpdateCount(batchId, parseInt(tempCount));
       setActiveBatch(null);
       setTempCount('');
    }
  };

  const startCounting = (batch: InventoryBatch) => {
    setActiveBatch(batch.id);
    setTempCount(batch.quantity.toString());
  }

  const filteredInventory = inventory.filter(i => i.locationType === countFilter);

  return (
    <div className="pb-32 flex flex-col h-full">
      <Header title="每日盘点" />
      <div className="px-5 mb-4 sticky top-[100px] z-20 bg-[#F2F2F7] pb-2 backdrop-blur-sm bg-opacity-95">
         <SegmentedControl 
          options={[
            { label: '货架 (销售)', value: LocationType.SHELF },
            { label: '库房 (存储)', value: LocationType.WAREHOUSE },
          ]}
          value={countFilter}
          onChange={(v) => setCountFilter(v as LocationType)}
        />
        <p className="text-gray-400 text-[10px] mt-2.5 text-center font-medium">
          {countFilter === LocationType.SHELF 
            ? '💡 核对货架，数量增加将自动从库房扣除对应规格库存。' 
            : '💡 核对库房整箱数量，确保库存准确。'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 space-y-4">
        {filteredInventory.length === 0 && (
          <div className="text-center text-gray-400 mt-10 text-[14px]">该区域暂无商品</div>
        )}
        {filteredInventory.map(batch => {
          const prod = products.find(p => p.id === batch.productId);
          const isEditing = activeBatch === batch.id;

          return (
            <Card key={batch.id} className={`transition-all duration-300 ${isEditing ? 'ring-2 ring-[#007AFF] shadow-xl scale-[1.01]' : ''}`}>
              <div className="flex justify-between items-start mb-2">
                 <div>
                   <h3 className="font-bold text-[16px] text-gray-900">{prod?.name}</h3>
                   <div className="text-[12px] text-gray-500 mt-0.5 font-medium">{batch.locationName}</div>
                   
                   {batch.locationType === LocationType.WAREHOUSE && prod?.boxSize && (
                      <div className="text-[10px] text-orange-600 font-bold mt-1.5 bg-orange-50 inline-block px-1.5 py-0.5 rounded">规格: {prod.boxSize}件/箱</div>
                   )}
                 </div>
                 {!isEditing && (
                    <div className="text-right">
                       <div className="text-[24px] font-bold text-gray-900">{batch.quantity}</div>
                       <div className="text-[10px] text-gray-400 font-medium uppercase tracking-wide mt-0.5">账面</div>
                    </div>
                 )}
              </div>

              {isEditing ? (
                <div className="mt-4 animate-fade-in bg-gray-50 p-2.5 rounded-[12px]">
                  <label className="text-[10px] font-bold text-[#007AFF] uppercase mb-1.5 block tracking-wide">输入实际数量 ({prod?.unitType === 'box' ? '箱' : '件'})</label>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      autoFocus
                      onKeyDown={preventInvalidNumberInput}
                      className="flex-1 bg-white border border-gray-200 rounded-[10px] px-3 py-2 text-[18px] font-bold outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                      value={tempCount}
                      onChange={e => setTempCount(e.target.value)}
                    />
                    <button 
                      onClick={() => handleUpdate(batch.id)}
                      className="bg-[#007AFF] text-white px-5 rounded-[10px] font-bold text-[13px] shadow-sm active:scale-95 transition-transform"
                    >
                      确认
                    </button>
                  </div>
                </div>
              ) : (
                <>
                <div className="text-[10px] text-gray-400 mt-2 mb-2.5">上次: {new Date(batch.lastCounted).toLocaleDateString()}</div>
                <Button variant="secondary" className="!py-2.5 !text-[14px] font-semibold bg-gray-100" onClick={() => startCounting(batch)}>
                   开始盘点
                </Button>
                </>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};

// 5. Report View
const ReportView: React.FC<{ 
  inventory: InventoryBatch[]; 
  products: Product[];
  transactions: StockTransaction[];
}> = ({ inventory, products, transactions }) => {
  const [period, setPeriod] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY'>('DAILY');
  
  const generateReportData = () => {
    const startDate = getStartOfPeriod(period);
    
    const reportItems: Record<string, {
      name: string;
      costPrice: number;
      sellingPrice: number;
      currentStock: number;
      shelfStock: number;
      warehouseStock: number;
      inbound: number;
      outbound: number;
    }> = {};

    products.forEach(p => {
      reportItems[p.id] = { 
        name: p.name,
        costPrice: p.costPrice || 0,
        sellingPrice: p.sellingPrice || 0,
        currentStock: 0, 
        shelfStock: 0, 
        warehouseStock: 0, 
        inbound: 0, 
        outbound: 0 
      };
    });

    inventory.forEach(batch => {
      if (!reportItems[batch.productId]) return;
      reportItems[batch.productId].currentStock += batch.quantity;
      if (batch.locationType === LocationType.SHELF) {
        reportItems[batch.productId].shelfStock += batch.quantity;
      } else {
        reportItems[batch.productId].warehouseStock += batch.quantity;
      }
    });

    transactions.forEach(tx => {
      const txDate = new Date(tx.timestamp);
      if (txDate >= startDate && reportItems[tx.productId]) {
        if (tx.type === TransactionType.INBOUND) {
          reportItems[tx.productId].inbound += tx.quantity;
        } else if (tx.type === TransactionType.OUTBOUND) {
          reportItems[tx.productId].outbound += tx.quantity;
        }
      }
    });

    return Object.values(reportItems).map(item => ({
      ...item,
      openingStock: item.currentStock - item.inbound + item.outbound,
      estimatedRevenue: item.outbound * item.sellingPrice,
      estimatedProfit: (item.outbound * item.sellingPrice) - (item.outbound * item.costPrice)
    })).filter(item => item.currentStock > 0 || item.inbound > 0 || item.outbound > 0);
  };

  const reportData = generateReportData();
  
  const totalRevenue = reportData.reduce((acc, curr) => acc + curr.estimatedRevenue, 0);
  const totalProfit = reportData.reduce((acc, curr) => acc + curr.estimatedProfit, 0);

  const handleExportCSV = () => {
    const header = ['商品名称', '成本价', '售价', '期初库存', '入库数量', '出库数量', '期末库存', '估计营业额', '估计毛利'];
    const rows = reportData.map(item => [
      item.name,
      item.costPrice,
      item.sellingPrice,
      item.openingStock,
      item.inbound,
      item.outbound,
      item.currentStock,
      item.estimatedRevenue.toFixed(2),
      item.estimatedProfit.toFixed(2)
    ]);
    
    const csvContent = "\uFEFF" + [header, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `经营报表_${period}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="pb-32 flex flex-col h-full">
      <Header title="经营报表" action={
        <button onClick={handleExportCSV} className="bg-blue-50 text-[#007AFF] p-2 rounded-full hover:bg-blue-100 transition-colors">
          <Download size={18} />
        </button>
      } />
      
      <div className="px-5 mb-5 sticky top-[100px] z-20 bg-[#F2F2F7] pb-2 space-y-3 backdrop-blur-sm bg-opacity-95">
        <SegmentedControl 
          options={[
            { label: '今日', value: 'DAILY' },
            { label: '本周', value: 'WEEKLY' },
            { label: '本月', value: 'MONTHLY' },
          ]}
          value={period}
          onChange={(v) => setPeriod(v as any)}
        />
        
        {/* Financial Summary Card */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="bg-[#007AFF] text-white border-none py-3.5 px-4 shadow-lg shadow-blue-200/50">
             <div className="text-blue-100 text-[10px] font-bold uppercase tracking-wide mb-1 flex items-center gap-1"><DollarSign size={10}/> 营业额</div>
             <div className="text-[20px] font-bold">¥{totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
          </Card>
          <Card className="bg-[#34C759] text-white border-none py-3.5 px-4 shadow-lg shadow-green-200/50">
             <div className="text-green-100 text-[10px] font-bold uppercase tracking-wide mb-1 flex items-center gap-1"><TrendingUp size={10}/> 毛利润</div>
             <div className="text-[20px] font-bold">¥{totalProfit.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</div>
          </Card>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 space-y-4">
        {reportData.length === 0 ? (
           <div className="text-center text-gray-400 mt-10 text-[14px]">该时间段内无交易数据</div>
        ) : (
          reportData.map((row, idx) => (
            <Card key={idx} className="space-y-3 px-4 py-3.5">
              <div className="flex justify-between items-center border-b border-gray-100 pb-2.5">
                <div>
                  <h3 className="font-semibold text-[15px] text-gray-900">{row.name}</h3>
                  <div className="text-[11px] text-gray-400 font-medium mt-0.5">成本: ¥{row.costPrice} | 售价: ¥{row.sellingPrice}</div>
                </div>
                <div className="text-right">
                  <div className="text-[12px] font-bold text-[#007AFF]">营收 ¥{row.estimatedRevenue.toFixed(0)}</div>
                  <div className="text-[10px] font-semibold text-green-600 mt-0.5">毛利 ¥{row.estimatedProfit.toFixed(0)}</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="bg-gray-50 py-2 rounded-[10px]">
                  <div className="text-[9px] text-gray-400 uppercase font-bold tracking-wide mb-0.5">期初</div>
                  <div className="font-bold text-gray-700 text-[13px]">{row.openingStock}</div>
                </div>
                <div className="bg-green-50 py-2 rounded-[10px] text-green-700">
                  <div className="text-[9px] opacity-60 uppercase font-bold tracking-wide mb-0.5">入库</div>
                  <div className="font-bold text-[13px]">+{row.inbound}</div>
                </div>
                <div className="bg-red-50 py-2 rounded-[10px] text-red-700">
                  <div className="text-[9px] opacity-60 uppercase font-bold tracking-wide mb-0.5">售出</div>
                  <div className="font-bold text-[13px]">-{row.outbound}</div>
                </div>
              </div>
              <div className="flex justify-between text-[10px] text-gray-400 font-medium pt-0.5">
                <span>库存: {row.currentStock}</span>
                <span>(货架: {row.shelfStock} / 库房: {row.warehouseStock})</span>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};


// --- Main App Orchestrator ---

const StockSnapApp: React.FC = () => {
  const [view, setView] = useState('home'); 
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  // Simulated Local Database (LocalStorage)
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('products');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  
  const [inventory, setInventory] = useState<InventoryBatch[]>(() => {
    try {
      const saved = localStorage.getItem('inventory');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [transactions, setTransactions] = useState<StockTransaction[]>(() => {
    try {
      const transactions = localStorage.getItem('transactions');
      // Migration: Ensure transaction IDs are unique if coming from old system
      // (Simplified: just parsing)
      return transactions ? JSON.parse(transactions) : [];
    } catch { return []; }
  });

  useEffect(() => { localStorage.setItem('products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('inventory', JSON.stringify(inventory)); }, [inventory]);
  useEffect(() => { localStorage.setItem('transactions', JSON.stringify(transactions)); }, [transactions]);

  // Alert/Toast Auto-hide
  useEffect(() => {
    if (alertMessage) {
      const timer = setTimeout(() => setAlertMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [alertMessage]);

  const handleAddNewProduct = (product: Product, batch: InventoryBatch) => {
    setProducts(prev => [...prev, product]);
    setInventory(prev => [...prev, batch]);
    
    const newTx: StockTransaction = {
      id: uuidv4(),
      productId: product.id,
      batchId: batch.id,
      type: TransactionType.INBOUND,
      quantity: batch.quantity,
      timestamp: new Date().toISOString()
    };
    setTransactions(prev => [...prev, newTx]);
    setView('inventory');
  };

  const handleAddBatch = (batch: InventoryBatch, boxSize?: number) => {
    if (boxSize) {
      setProducts(prev => prev.map(p => p.id === batch.productId ? { ...p, boxSize } : p));
    }

    setInventory(prev => [...prev, batch]);
    const newTx: StockTransaction = {
      id: uuidv4(),
      productId: batch.productId,
      batchId: batch.id,
      type: TransactionType.INBOUND,
      quantity: batch.quantity,
      timestamp: new Date().toISOString()
    };
    setTransactions(prev => [...prev, newTx]);
    setView('inventory');
  };

  const handleUpdateCount = (batchId: string, newCount: number) => {
    let diff = 0;
    const oldBatch = inventory.find(i => i.id === batchId);
    if (!oldBatch) return;

    diff = newCount - oldBatch.quantity;
    
    // Optimistic Update
    setInventory(prev => prev.map(item => {
      if (item.id === batchId) {
        return { ...item, quantity: newCount, lastCounted: new Date().toISOString() };
      }
      return item;
    }));

    // Logic: If Shelf count increases (Restocked), deduct from Warehouse
    if (oldBatch.locationType === LocationType.SHELF && diff > 0) {
      const product = products.find(p => p.id === oldBatch.productId);
      const warehouseBatch = inventory.find(i => i.productId === oldBatch.productId && i.locationType === LocationType.WAREHOUSE && i.quantity > 0);
      
      if (warehouseBatch) {
        const deductAmount = product?.boxSize || 1; 
        
        setInventory(prev => prev.map(item => {
          if (item.id === warehouseBatch.id) {
            return { ...item, quantity: Math.max(0, item.quantity - deductAmount) };
          }
          return item;
        }));
        
        setAlertMessage(`补货提醒：已自动扣减库房 ${deductAmount} 件。库房剩余: ${warehouseBatch.quantity - deductAmount}`);
      } else {
        setAlertMessage(`补货提醒：货架已补货，但库房无对应库存。`);
      }
    }

    if (diff !== 0) {
      const tx: StockTransaction = {
        id: uuidv4(),
        productId: oldBatch.productId,
        batchId: oldBatch.id,
        type: diff > 0 ? TransactionType.INBOUND : TransactionType.OUTBOUND,
        quantity: Math.abs(diff),
        timestamp: new Date().toISOString()
      };
      setTransactions(prev => [...prev, tx]);
    }
  };

  // Modern iOS-style Liquid Glass Navigation Bar
  const NavBar = () => (
    <div className="fixed bottom-0 left-0 right-0 nav-glass pb-safe pt-2 px-6 flex justify-between items-center z-50 h-[84px] max-w-md mx-auto">
      <button onClick={() => setView('home')} className={`flex flex-col items-center gap-1 transition-colors duration-300 ${view === 'home' ? 'text-[#007AFF]' : 'text-gray-400'}`}>
        <Home size={24} strokeWidth={view === 'home' ? 2.5 : 2} />
        <span className="text-[10px] font-medium tracking-tight">首页</span>
      </button>
      <button onClick={() => setView('inventory')} className={`flex flex-col items-center gap-1 transition-colors duration-300 ${view === 'inventory' ? 'text-[#007AFF]' : 'text-gray-400'}`}>
        <Package size={24} strokeWidth={view === 'inventory' ? 2.5 : 2} />
        <span className="text-[10px] font-medium tracking-tight">库存</span>
      </button>
      
      {/* Redesigned Floating Action Button - Squircle Style */}
      <div className="-mt-12">
        <button 
          onClick={() => setView('add')}
          className="bg-[#007AFF] text-white w-[56px] h-[56px] rounded-[20px] shadow-lg shadow-blue-500/30 flex items-center justify-center active:scale-90 transition-all duration-300 border-[4px] border-[#F2F2F7]"
        >
          <Plus size={28} strokeWidth={3} />
        </button>
      </div>

      <button onClick={() => setView('daily')} className={`flex flex-col items-center gap-1 transition-colors duration-300 ${view === 'daily' ? 'text-[#007AFF]' : 'text-gray-400'}`}>
        <ClipboardCheck size={24} strokeWidth={view === 'daily' ? 2.5 : 2} />
        <span className="text-[10px] font-medium tracking-tight">盘点</span>
      </button>
      <button onClick={() => setView('report')} className={`flex flex-col items-center gap-1 transition-colors duration-300 ${view === 'report' ? 'text-[#007AFF]' : 'text-gray-400'}`}>
        <BarChart2 size={24} strokeWidth={view === 'report' ? 2.5 : 2} />
        <span className="text-[10px] font-medium tracking-tight">报表</span>
      </button>
    </div>
  );

  return (
    <div className="max-w-md mx-auto h-screen bg-[#F2F2F7] overflow-hidden relative shadow-2xl">
      {/* Global Alert Toast */}
      {alertMessage && (
        <div className="absolute top-28 left-5 right-5 bg-black/80 backdrop-blur-xl text-white px-4 py-3.5 rounded-[16px] shadow-2xl z-[100] flex items-start gap-3 animate-fade-in text-[14px] font-medium border border-white/10">
          <AlertTriangle className="text-yellow-400 shrink-0 mt-0.5" size={18} />
          <div className="leading-snug">{alertMessage}</div>
        </div>
      )}

      {view === 'home' && (
        <DashboardView inventory={inventory} products={products} transactions={transactions} onNavigate={setView} />
      )}
      {view === 'inventory' && (
        <InventoryView inventory={inventory} products={products} />
      )}
      {view === 'add' && (
        <AddStockView 
          products={products}
          transactions={transactions}
          onSaveNew={handleAddNewProduct} 
          onSaveExisting={handleAddBatch}
          onCancel={() => setView('home')} 
        />
      )}
      {view === 'daily' && (
        <DailyCountView inventory={inventory} products={products} onUpdateCount={handleUpdateCount} />
      )}
      {view === 'report' && (
        <ReportView inventory={inventory} products={products} transactions={transactions} />
      )}
      
      {view !== 'add' && <NavBar />}
    </div>
  );
};

export default StockSnapApp;