import { calculateRevenue, clamp, DEFAULTS } from './calculator.js';

const byId = (id) => document.getElementById(id);
const currencyFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const percentFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
const money = (value) => currencyFormatter.format(value === 0 ? 0 : value) + ' ₽';

const priceInput = byId('price');
const discountInput = byId('discountAmount');
const discountSlider = byId('discount');
const commissionInput = byId('commission');
const enabledInput = byId('enabled');
const presets = [...document.querySelectorAll('[data-discount]')];

function render() {
  const result = calculateRevenue(
    priceInput.valueAsNumber,
    enabledInput.checked ? discountInput.valueAsNumber : 0,
    commissionInput.valueAsNumber,
  );

  const { price, discount, fee, deductions, net, withoutDiscount, retainedPercent } = result;

  byId('net').textContent = money(net);
  byId('net').classList.toggle('negative', net < 0);
  byId('retained').textContent = retainedPercent === null
    ? 'Укажи цену товара'
    : percentFormatter.format(retainedPercent) + '% от цены товара';

  byId('netLine').textContent = money(net);
  byId('discountLine').textContent = money(-discount);
  byId('commissionLine').textContent = money(-fee);
  byId('deductions').textContent = money(deductions);
  byId('without').textContent = money(withoutDiscount);

  const base = Math.max(price, deductions, 1);
  byId('netBar').style.width = Math.max(net, 0) / base * 100 + '%';
  byId('deliveryBar').style.width = discount / base * 100 + '%';
  byId('commissionBar').style.width = fee / base * 100 + '%';
  byId('bar').setAttribute('aria-label',
    'Выручка ' + money(net) + ', скидка ' + money(discount) + ', комиссия ' + money(fee));

  // The slider is a shortcut only; custom amounts stay exact in the numeric field.
  const sliderMin = Number(discountSlider.min);
  const sliderMax = Number(discountSlider.max);
  const sliderStep = Number(discountSlider.step);
  const sliderAmount = clamp(discountInput.valueAsNumber, sliderMin, sliderMax);
  discountSlider.value = sliderMin + Math.round((sliderAmount - sliderMin) / sliderStep) * sliderStep;
  discountInput.disabled = !enabledInput.checked;
  discountSlider.disabled = !enabledInput.checked;
  byId('discountControls').classList.toggle('disabled', !enabledInput.checked);

  presets.forEach((button) => {
    const active = enabledInput.checked && Number(button.dataset.discount) === discount;
    button.disabled = !enabledInput.checked;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

for (const input of [priceInput, discountInput, commissionInput, enabledInput]) {
  input.addEventListener('input', render);
}

discountSlider.addEventListener('input', () => {
  discountInput.value = discountSlider.value;
  render();
});

// Normalize values after editing without interrupting typing.
for (const [input, precision] of [[priceInput, 100], [discountInput, 100], [commissionInput, 10]]) {
  input.addEventListener('change', () => {
    input.value = Math.round(clamp(input.valueAsNumber, 0, Number(input.max)) * precision) / precision;
    render();
  });
}

presets.forEach((button) => button.addEventListener('click', () => {
  discountInput.value = button.dataset.discount;
  render();
}));

byId('reset').addEventListener('click', () => {
  priceInput.value = DEFAULTS.price;
  discountInput.value = DEFAULTS.discount;
  commissionInput.value = DEFAULTS.commission;
  enabledInput.checked = true;
  render();
});

render();
