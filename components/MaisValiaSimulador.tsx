import React, { useState } from 'react';
import { CurrencyInput, CustomSelect, RadioGroup } from './ui/FormElements';
import { SimulationData, MONTHS, YEARS } from '../types';
import { Calculator } from 'lucide-react';

interface CalculationResult {
  saleValue: number;
  coefficient: number;
  updatedAcquisition: number;
  expenses: number;
  reinvested: number;
  capitalGain: number;
  taxableAmount: number;
  taxAmount: number;
}

const MaisValiaSimulador: React.FC = () => {
  const [data, setData] = useState<SimulationData>({
    acquisitionValue: 0,
    acquisitionYear: 2020,
    acquisitionMonth: 'Dezembro',
    saleValue: 0,
    saleYear: 2025,
    saleMonth: 'Dezembro',
    
    hasExpenses: false,
    expensesWorks: 0,
    expensesIMT: 0,
    expensesCommission: 0,
    expensesOther: 0,

    soldToState: false,
    isHPP: 'yes',
    
    reinvestInNewHome: false,
    reinvestValue: 0,

    reinvest: false,
    amortizationValue: 0,

    isRetired: false,
    selfBuilt: false,
    jointDeclaration: true,
    
    annualIncome: 0,
    
    hasStateSupport: false,
    supportYear: 2023,
    supportMonth: 'Dezembro'
  });

  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleInputChange = (field: keyof SimulationData, value: any) => {
    setData(prev => ({ ...prev, [field]: value }));
    setResult(null); // Reset result on change
  };

  const calculateResult = () => {
    const acquisition = Number(data.acquisitionValue);
    const sale = Number(data.saleValue);
    
    // 1. Coefficient calculation (Mock logic: 1 + 2% per year difference)
    // In a real app, this would come from a table based on data.acquisitionYear
    const yearDiff = data.saleYear - data.acquisitionYear;
    const coefficient = yearDiff > 0 ? 1 + (yearDiff * 0.02) : 1.00; 
    
    // 2. Updated Acquisition Value
    const updatedAcquisition = acquisition * coefficient;

    // 3. Expenses
    let totalExpenses = 0;
    if (data.hasExpenses) {
      totalExpenses = Number(data.expensesWorks) + Number(data.expensesIMT) + Number(data.expensesCommission) + Number(data.expensesOther);
    }

    // 4. Reinvestment / Amortization Sum
    let totalReinvested = 0;
    
    if (!data.soldToState) {
       if (data.isHPP === 'yes') {
          if (data.reinvestInNewHome) totalReinvested += Number(data.reinvestValue);
          if (data.reinvest) totalReinvested += Number(data.amortizationValue);
       } else if (data.isHPP === 'less_than_12' || data.isHPP === 'no') {
          totalReinvested += Number(data.reinvestValue);
          totalReinvested += Number(data.amortizationValue);
       }
    }

    // 5. Capital Gain Calculation
    // Logic: Sale - UpdatedAcq - Expenses - Reinvested
    // Note: This subtracts the full reinvested amount to mimic the visual "table" style calculation requested.
    
    let displayedGain = sale - updatedAcquisition - totalExpenses - totalReinvested;
    
    // Exemptions that force 0 gain
    if (data.soldToState) {
      displayedGain = 0;
    } else if (data.isHPP === 'yes' && data.isRetired && data.reinvest) {
        // Retirement exemption simplification
        displayedGain = 0; 
    }
    
    if (displayedGain < 0) displayedGain = 0;

    // 6. Taxable Amount (50% rule)
    const taxableAmount = displayedGain * 0.5;

    // 7. Estimated Tax
    // Progressive tax rates simplified
    let taxRate = 0.28; 
    const income = Number(data.annualIncome);
    if (income > 78834) taxRate = 0.48;
    else if (income > 39791) taxRate = 0.435; // Approx bracket
    else if (income > 27146) taxRate = 0.37;
    else if (income > 21321) taxRate = 0.35;
    else if (income > 16472) taxRate = 0.285;
    else taxRate = 0.23; // Lowest brackets approx avg

    const taxAmount = taxableAmount * taxRate;

    setResult({
        saleValue: sale,
        coefficient: coefficient,
        updatedAcquisition: updatedAcquisition,
        expenses: totalExpenses,
        reinvested: totalReinvested,
        capitalGain: displayedGain,
        taxableAmount: taxableAmount,
        taxAmount: taxAmount
    });
  };

  const formatCurrencyPlain = (val: number) => {
      // Formats like 1.222,00€ (no space before € to match print)
      return val.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '€';
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 bg-white shadow-xl rounded-2xl my-8 border border-gray-100">
      
      {/* Header */}
      <div className="border-b-2 border-navy-900 pb-4 mb-8 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-navy-900">Simulador de Mais-Valias</h1>
        <div className="bg-navy-900 p-2 rounded-full">
           <Calculator className="text-white w-6 h-6" />
        </div>
      </div>

      {/* --- Section 1: Values --- */}
      <section className="mb-10 animate-fade-in">
        <h2 className="text-lg font-bold text-navy-900 mb-6 flex items-center">
          Valor de Aquisição
        </h2>
        
        <div className="grid grid-cols-1 gap-6">
          <CurrencyInput
            label="Valor de aquisição"
            value={data.acquisitionValue || ''}
            onChange={(e) => handleInputChange('acquisitionValue', e.target.value)}
            error={Number(data.acquisitionValue) < 0 ? "O valor deve ser maior ou igual a zero" : undefined}
          />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <CustomSelect
              label="Ano"
              tooltip="Ano da escritura de compra"
              options={YEARS}
              value={data.acquisitionYear}
              onChange={(e) => handleInputChange('acquisitionYear', Number(e.target.value))}
            />
            <CustomSelect
              label="Mês"
              options={MONTHS}
              value={data.acquisitionMonth}
              onChange={(e) => handleInputChange('acquisitionMonth', e.target.value)}
            />
          </div>
        </div>
      </section>

      <section className="mb-10">
        <h2 className="text-lg font-bold text-navy-900 mb-6">
          Valor de Venda
        </h2>
        
        <div className="grid grid-cols-1 gap-6">
          <CurrencyInput
            label="Valor de realização"
            tooltip="Valor pelo qual vendeu o imóvel"
            value={data.saleValue || ''}
            onChange={(e) => handleInputChange('saleValue', e.target.value)}
          />
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <CustomSelect
              label="Ano"
              tooltip="Ano da escritura de venda"
              options={YEARS}
              value={data.saleYear}
              onChange={(e) => handleInputChange('saleYear', Number(e.target.value))}
            />
            <CustomSelect
              label="Mês"
              options={MONTHS}
              value={data.saleMonth}
              onChange={(e) => handleInputChange('saleMonth', e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* --- Section 2: Expenses --- */}
      <section className="mb-12">
        <div className="flex flex-col gap-4 mb-6">
          <label className="text-lg font-bold text-navy-900 flex items-center">
            Teve despesas e encargos (obras, IMT, Imposto do selo, outros)?
          </label>
          <RadioGroup
            name="hasExpenses"
            options={[{ label: 'Sim', value: true }, { label: 'Não', value: false }]}
            selectedValue={data.hasExpenses}
            onChange={(val) => handleInputChange('hasExpenses', val)}
          />
        </div>

        {data.hasExpenses && (
          <div className="mt-4 p-6 border border-gray-200 rounded-xl bg-gray-50 space-y-6 animate-fade-in">
            <h3 className="text-md font-bold text-navy-900 mb-2 flex items-center border-b border-gray-200 pb-2">
              Despesas e encargos
            </h3>
            
            <CurrencyInput
              label="Obras e melhorias"
              tooltip="Obras realizadas nos últimos 12 anos"
              value={data.expensesWorks || ''}
              onChange={(e) => handleInputChange('expensesWorks', e.target.value)}
            />
            <CurrencyInput
              label="IMT"
              value={data.expensesIMT || ''}
              onChange={(e) => handleInputChange('expensesIMT', e.target.value)}
            />
            <CurrencyInput
              label="Comissão Imobiliária"
              value={data.expensesCommission || ''}
              onChange={(e) => handleInputChange('expensesCommission', e.target.value)}
            />
             <CurrencyInput
              label="Outros"
              tooltip="Imposto de selo, custos de registo e notariais"
              value={data.expensesOther || ''}
              onChange={(e) => handleInputChange('expensesOther', e.target.value)}
            />
          </div>
        )}
      </section>

      {/* --- Section 3: IRS Calculation --- */}
      <section className="mb-10 pt-8 border-t border-gray-200">
        <div className="border-b-2 border-navy-900 pb-4 mb-8">
          <h2 className="text-xl font-bold text-navy-900">
            Cálculo do imposto a pagar em sede de IRS
          </h2>
        </div>

        <div className="space-y-10">
          
          {/* Question: Sold to State? */}
          <div>
            <label className="block text-base font-semibold text-navy-900 mb-4 leading-relaxed">
              A venda deste imóvel para habitação foi feita ao Estado, às Regiões Autónomas ou entidades públicas empresariais na área da habitação ou às autarquias locais?
            </label>
            <RadioGroup
              name="soldToState"
              options={[{ label: 'Sim', value: true }, { label: 'Não', value: false }]}
              selectedValue={data.soldToState}
              onChange={(val) => handleInputChange('soldToState', val)}
            />
          </div>

          {!data.soldToState && (
            <div className="space-y-10 animate-fade-in">
              {/* Question: HPP */}
              <div>
                <label className="block text-base font-semibold text-navy-900 mb-4 leading-relaxed flex items-center">
                  O imóvel era a sua habitação própria e permanente (HPP) ou do seu agregado familiar há, pelo menos 12 meses?
                </label>
                <RadioGroup
                  name="isHPP"
                  options={[
                    { label: 'Sim', value: 'yes' },
                    { label: 'Não, era há menos de 12 meses', value: 'less_than_12' },
                    { label: 'Não', value: 'no' }
                  ]}
                  selectedValue={data.isHPP}
                  onChange={(val) => handleInputChange('isHPP', val)}
                />
              </div>

              {/* Conditional Group: Only show full block if HPP is Yes */}
              {data.isHPP === 'yes' && (
                <div className="space-y-10 animate-fade-in">
                  {/* Question: Retired */}
                  <div>
                    <label className="block text-base font-semibold text-navy-900 mb-4">
                      Está reformado ou tem mais de 65 anos?
                    </label>
                    <RadioGroup
                      name="isRetired"
                      options={[{ label: 'Sim', value: true }, { label: 'Não', value: false }]}
                      selectedValue={data.isRetired}
                      onChange={(val) => handleInputChange('isRetired', val)}
                    />
                  </div>

                  {/* Question: Self Built */}
                  <div>
                    <label className="block text-base font-semibold text-navy-900 mb-4 flex items-center">
                      A habitação foi construída por si?
                    </label>
                    <RadioGroup
                      name="selfBuilt"
                      options={[{ label: 'Sim', value: true }, { label: 'Não', value: false }]}
                      selectedValue={data.selfBuilt}
                      onChange={(val) => handleInputChange('selfBuilt', val)}
                    />
                  </div>

                  {/* Reinvestment Options Box - plain */}
                  <div className="space-y-10">
                     {/* Question: Reinvest in new home */}
                    <div>
                      <label className="block text-base font-semibold text-navy-900 mb-4 flex items-center">
                        {data.isRetired 
                          ? "Pretende reinvestir o dinheiro noutra HPP e/ou num contrato de seguro, num fundo de pensões aberto ou contribuir para o regime público de capitalização?"
                          : "Pretende reinvestir o dinheiro noutra habitação própria permanente?"
                        }
                      </label>
                      <RadioGroup
                        name="reinvestInNewHome"
                        options={[{ label: 'Sim', value: true }, { label: 'Não', value: false }]}
                        selectedValue={data.reinvestInNewHome}
                        onChange={(val) => handleInputChange('reinvestInNewHome', val)}
                      />
                      {data.reinvestInNewHome && (
                        <div className="mt-6 animate-fade-in">
                          <CurrencyInput
                            label="Valor a Reinvestir"
                            value={data.reinvestValue || ''}
                            onChange={(e) => handleInputChange('reinvestValue', e.target.value)}
                          />
                        </div>
                      )}
                    </div>

                    {/* Question: Amortization */}
                    <div>
                      <label className="block text-base font-semibold text-navy-900 mb-4 flex items-center">
                        Pretende amortizar o crédito habitação com o valor da sua mais-valia?
                      </label>
                      <RadioGroup
                        name="reinvest"
                        options={[{ label: 'Sim', value: true }, { label: 'Não', value: false }]}
                        selectedValue={data.reinvest}
                        onChange={(val) => handleInputChange('reinvest', val)}
                      />
                       {data.reinvest && (
                        <div className="mt-6 animate-fade-in">
                          <CurrencyInput
                            label="Valor a amortizar"
                            value={data.amortizationValue || ''}
                            onChange={(e) => handleInputChange('amortizationValue', e.target.value)}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional Group: Show Inputs directly if HPP is 'less_than_12' OR 'no' */}
              {(data.isHPP === 'less_than_12' || data.isHPP === 'no') && (
                <div key={data.isHPP} className="space-y-6 animate-fade-in mt-6">
                   <CurrencyInput
                      label="Valor a Reinvestir"
                      value={data.reinvestValue || ''}
                      onChange={(e) => handleInputChange('reinvestValue', e.target.value)}
                    />
                    <CurrencyInput
                      label="Valor a amortizar"
                      value={data.amortizationValue || ''}
                      onChange={(e) => handleInputChange('amortizationValue', e.target.value)}
                    />
                </div>
              )}

              {/* Question: Joint Declaration */}
              <div>
                <label className="block text-base font-semibold text-navy-900 mb-4">
                  Tem declaração fiscal conjunta?
                </label>
                <RadioGroup
                  name="jointDeclaration"
                  options={[{ label: 'Sim', value: true }, { label: 'Não', value: false }]}
                  selectedValue={data.jointDeclaration}
                  onChange={(val) => handleInputChange('jointDeclaration', val)}
                />
              </div>

              {/* Question: Annual Income */}
              <div>
                <label className="block text-base font-bold text-navy-900 mb-6">
                  Qual é o seu Rendimento Anual Coletável para IRS?
                </label>
                <CurrencyInput
                  label="Valor Bruto"
                  tooltip="Rendimento anual sujeito a IRS"
                  value={data.annualIncome || ''}
                  onChange={(e) => handleInputChange('annualIncome', e.target.value)}
                />
              </div>

              {/* Question: State Support */}
              <div>
                <label className="block text-base font-semibold text-navy-900 mb-4 leading-relaxed">
                  Relativamente ao imóvel alienado, beneficiou de apoio não reembolsável concedido pelo Estado ou outras entidades públicas para a aquisição, construção, reconstrução ou realização de obras de conservação de valor superior a 30% do valor patrimonial tributário do imóvel?
                </label>
                <RadioGroup
                  name="hasStateSupport"
                  options={[{ label: 'Sim', value: true }, { label: 'Não', value: false }]}
                  selectedValue={data.hasStateSupport}
                  onChange={(val) => handleInputChange('hasStateSupport', val)}
                />
                
                {data.hasStateSupport && (
                  <div className="mt-4 p-6 border border-gray-200 rounded-xl bg-gray-50 space-y-6 animate-fade-in">
                    <h3 className="text-md font-bold text-navy-900 mb-2 border-b border-gray-200 pb-2">
                      Detalhes do apoio
                    </h3>
                    <label className="block text-base font-bold text-navy-900 mb-6">
                      Quando recebeu o apoio?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <CustomSelect
                        label="Ano"
                        options={YEARS}
                        value={data.supportYear}
                        onChange={(e) => handleInputChange('supportYear', Number(e.target.value))}
                      />
                      <CustomSelect
                        label="Mês"
                        options={MONTHS}
                        value={data.supportMonth}
                        onChange={(e) => handleInputChange('supportMonth', e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </section>

      {/* Action */}
      <div className="mt-12 flex flex-col items-center gap-4">
        {!result && (
            <button
            onClick={calculateResult}
            className="w-full bg-navy-900 hover:bg-navy-800 text-white font-bold py-4 px-12 rounded-lg transition-colors text-lg shadow-md"
            >
            Simular
            </button>
        )}

        {result && (
          <div className="w-full animate-fade-in">
             {/* Main Result Box - changed from orange to navy */}
             <div className="bg-navy-900 p-6 rounded-t-lg shadow-lg flex flex-col md:flex-row justify-between items-center text-white gap-4">
                 <span className="text-lg font-bold">Imposto a pagar aproximadamente:</span>
                 <span className="text-3xl font-bold">{formatCurrencyPlain(result.taxAmount)}</span>
             </div>
             
             {/* Summary White Box */}
             <div className="bg-white p-8 shadow-md rounded-b-lg mb-8 grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-gray-200">
                 <div>
                    <p className="text-navy-900 font-medium mb-1">O valor da sua mais-valia será:</p>
                    <p className="text-navy-900 text-2xl font-bold">{formatCurrencyPlain(result.capitalGain)}</p>
                 </div>
                 <div className="pt-4 md:pt-0 md:pl-8">
                    <p className="text-navy-900 font-medium mb-1">Deste valor, a parte tributável será:</p>
                    <p className="text-navy-900 text-2xl font-bold">{formatCurrencyPlain(result.taxableAmount)}</p>
                 </div>
             </div>

             {/* Tab Title */}
             <div className="mb-0">
                <div className="bg-white inline-block px-6 py-3 rounded-t-lg font-bold text-navy-900 border-t border-x border-gray-200 shadow-sm relative top-[1px] z-10">
                    Mais-valia
                </div>
                <div className="hidden inline-block px-6 py-3 text-gray-400">
                    Imposto a pagar em sede de IRS
                </div>
             </div>

             {/* Detailed Table */}
             <div className="bg-white rounded-b-lg rounded-tr-lg shadow-sm border border-gray-200 overflow-hidden mb-10">
                <div className="p-6 space-y-4">
                    
                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-navy-900 font-semibold">Valor de venda</span>
                        <span className="text-navy-900 font-bold">{formatCurrencyPlain(result.saleValue)}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-navy-900 font-semibold">Coeficiente de atualização monetária</span>
                        <span className="text-navy-900 font-bold">{result.coefficient.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-navy-900 font-semibold">Valor de aquisição atualizado</span>
                        <span className="text-navy-900 font-bold whitespace-nowrap">
                            – {formatCurrencyPlain(result.updatedAcquisition)}
                        </span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-navy-900 font-semibold">Despesas e encargos</span>
                        <span className="text-navy-900 font-bold whitespace-nowrap">
                            – {formatCurrencyPlain(result.expenses)}
                        </span>
                    </div>

                    <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-navy-900 font-semibold">Valor reinvestido em nova habitação</span>
                        <span className="text-navy-900 font-bold whitespace-nowrap">
                             {result.reinvested > 0 ? `– ${formatCurrencyPlain(result.reinvested)}` : '0,00€'}
                        </span>
                    </div>

                    <div className="flex justify-between items-center pt-4">
                        <span className="text-navy-900 font-bold text-lg">Mais-valia</span>
                        <span className="text-navy-900 font-bold text-lg">{formatCurrencyPlain(result.capitalGain)}</span>
                    </div>

                </div>
             </div>

             {/* Notes Section */}
             <div className="bg-[#f4f4f6] p-6 rounded-lg text-navy-900">
                 <h3 className="text-lg font-bold text-navy-900 mb-4">Notas:</h3>
                 
                 <div className="mb-6">
                    <h4 className="font-bold mb-2">Código do IRS, art. 43º nº2</h4>
                    <p className="text-sm text-gray-700 leading-relaxed">
                        O saldo positivo entre as mais-valias e as menos-valias, realizadas no mesmo ano, é englobado em 50 % do seu valor.
                    </p>
                 </div>

                 <div>
                    <h4 className="font-bold mb-2">Como é que calculamos o imposto?</h4>
                    <p className="text-sm text-gray-700 leading-relaxed mb-2">
                    Em boa verdade, o cálculo do imposto resulta de todos os rendimentos e não se pode dizer que determinado montante corresponda a este ou àquele tipo de rendimento. Mas como o que a maior parte das pessoas pretende saber é quanto vai pagar a mais de imposto por causa da mais-valia, esta abordagem de calcular a diferença entre o cenário com mais-valias e sem mais-valias é aceitável. E, uma vez que isto pretende ser apenas uma aproximação, as regras de cálculo de imposto e os escalões utilizados são sempre os mais atuais e referentes ao Continente, não os que estavam em vigor no ano da realização, nem as taxas que são aplicadas nas Regiões Autónomas.
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed">
                    Para além disso, há outros fatores que ainda podem afetar os cálculos. Por exemplo, se não tem rendimento coletável, não pode deduzir as deduções à coleta. No entanto, a coleta apurada com a mais-valia, já permite que estas sejam deduzidas, o que pode, no limite, dar um imposto a pagar de zero. Mais uma vez, não se pretende aqui o rigor e complexidade de uma declaração de IRS, apenas dar uma ideia da ordem de grandeza do valor do imposto a pagar.
                    </p>
                 </div>
             </div>
             
             <div className="mt-8 flex justify-center">
                <button
                    onClick={() => setResult(null)}
                    className="text-navy-900 font-semibold hover:underline"
                >
                    Nova Simulação
                </button>
             </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default MaisValiaSimulador;