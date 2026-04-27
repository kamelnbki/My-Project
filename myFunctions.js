// ════════════════════════════════════════════
// myFunctions.js — مطعم الأصالة (صفحة الوجبات)
// ════════════════════════════════════════════
//   ملاحظة:
//   - jQuery يُستخدم فقط لإظهار/إخفاء التفاصيل والنموذج والنافذة.
//   - باقي البرمجة بـ JavaScript عادي وبسيط.
// ════════════════════════════════════════════


// ──────────────────────────────────────────
// 1) إظهار/إخفاء تفاصيل الوجبة عند الضغط على زر "عرض التفاصيل"
// ──────────────────────────────────────────
function showDetails(button) {
  // صف التفاصيل هو الصف الذي يأتي بعد صف الوجبة مباشرة
  var detailsRow = $(button).closest('tr').next('.details-row');

  // إذا التفاصيل ظاهرة الآن => نخفيها، وإلا نُظهرها
  if (detailsRow.is(':visible')) {
    detailsRow.hide();
    button.innerText = 'عرض التفاصيل';
  } else {
    detailsRow.show();
    button.innerText = 'إخفاء التفاصيل';
  }
}


// ──────────────────────────────────────────
// 2) زر "متابعة": إظهار النموذج بعد التأكد من اختيار وجبة
// ──────────────────────────────────────────
function continueOrder() {
  // نعدّ كم وجبة مختارة
  var checkboxes = document.getElementsByClassName('meal-check');
  var count = 0;

  for (var i = 0; i < checkboxes.length; i++) {
    if (checkboxes[i].checked) {
      count = count + 1;
    }
  }

  // إذا لا يوجد وجبة مختارة، نعرض رسالة ونخرج
  if (count === 0) {
    alert('يرجى اختيار وجبة واحدة على الأقل.');
    return;
  }

  // إظهار النموذج (jQuery)
  $('#formSection').show();
}


// ──────────────────────────────────────────
// 3) إغلاق النموذج (زر إلغاء)
// ──────────────────────────────────────────
function closeForm() {
  $('#formSection').hide();
}


// ──────────────────────────────────────────
// 4) إغلاق نافذة النجاح
// ──────────────────────────────────────────
function closeModal() {
  $('#successModal').hide();
}


// ──────────────────────────────────────────
// 5) إرسال النموذج: التحقق من المدخلات وحساب الفاتورة
// ──────────────────────────────────────────
function submitOrder() {
  // قراءة قيم الحقول
  var name   = document.getElementById('fullName').value.trim();
  var bank   = document.getElementById('bankAccount').value.trim();
  var date   = document.getElementById('orderDate').value.trim();
  var mobile = document.getElementById('mobile').value.trim();

  // متغير لتتبع صحة المدخلات
  var valid = true;

  // مسح رسائل الخطأ القديمة
  document.getElementById('fullNameError').innerText    = '';
  document.getElementById('bankAccountError').innerText = '';
  document.getElementById('orderDateError').innerText   = '';
  document.getElementById('mobileError').innerText      = '';


  // ── (أ) التحقق من الاسم الكامل (اختياري) ──
  // حروف إنكليزية فقط، اسمان بينهما فراغ واحد
  if (name !== '') {
    var nameRegex = /^[A-Za-z]+ [A-Za-z]+$/;
    if (!nameRegex.test(name)) {
      document.getElementById('fullNameError').innerText =
        'الاسم بالإنكليزية فقط، اسمان بينهما فراغ واحد';
      valid = false;
    }
  }


  // ── (ب) التحقق من رقم الحساب المصرفي (إلزامي) ──
  // 6 خانات أرقام، يمكن أن يبدأ بصفر
  if (bank === '') {
    document.getElementById('bankAccountError').innerText =
      'رقم الحساب المصرفي إلزامي';
    valid = false;
  } else {
    var bankRegex = /^[0-9]{6}$/;
    if (!bankRegex.test(bank)) {
      document.getElementById('bankAccountError').innerText =
        '6 خانات أرقام فقط';
      valid = false;
    }
  }


  // ── (ج) التحقق من التاريخ (اختياري) — صيغة dd-mm-yyyy ──
  if (date !== '') {
    var dateRegex = /^[0-9]{2}-[0-9]{2}-[0-9]{4}$/;
    if (!dateRegex.test(date)) {
      document.getElementById('orderDateError').innerText =
        'الصيغة الصحيحة: dd-mm-yyyy';
      valid = false;
    }
  }


  // ── (د) التحقق من رقم الموبايل (اختياري) — Syriatel أو MTN ──
  if (mobile !== '') {
    var mobileRegex = /^09[3456789][0-9]{7}$/;
    if (!mobileRegex.test(mobile)) {
      document.getElementById('mobileError').innerText =
        'يجب أن يطابق أرقام Syriatel أو MTN';
      valid = false;
    }
  }


  // إذا يوجد خطأ في أي حقل، نوقف العملية
  if (!valid) {
    return false;
  }


  // ──────────────────────────────────────────
  // حساب الفاتورة
  // ──────────────────────────────────────────
  var subtotal = 0;
  var mealsHTML = '';

  var rows = document.getElementsByClassName('meal-row');
  for (var j = 0; j < rows.length; j++) {
    var checkbox = rows[j].getElementsByClassName('meal-check')[0];

    if (checkbox.checked) {
      var code     = rows[j].getElementsByClassName('col-code')[0].innerText;
      var mealName = rows[j].getElementsByClassName('col-name')[0].innerText;
      var price    = parseInt(
        rows[j].getElementsByClassName('col-price')[0].getAttribute('data-price')
      );

      subtotal = subtotal + price;
      mealsHTML = mealsHTML +
        '<tr>' +
          '<td>' + code + '</td>' +
          '<td>' + mealName + '</td>' +
          '<td>' + price + ' ل.س</td>' +
        '</tr>';
    }
  }

  var tax = subtotal * 0.10;   // الضريبة 10%
  var net = subtotal + tax;    // المبلغ الصافي = الإجمالي + الضريبة


  // ──────────────────────────────────────────
  // ملء نافذة النجاح بالمعلومات
  // ──────────────────────────────────────────
  document.getElementById('modalMealsBody').innerHTML = mealsHTML;
  document.getElementById('modalSubtotal').innerText  = subtotal + ' ل.س';
  document.getElementById('modalTax').innerText       = tax      + ' ل.س';
  document.getElementById('modalNet').innerText       = net      + ' ل.س';

  document.getElementById('modalName').innerText   = (name   === '') ? '—' : name;
  document.getElementById('modalBank').innerText   = bank;
  document.getElementById('modalDate').innerText   = (date   === '') ? '—' : date;
  document.getElementById('modalMobile').innerText = (mobile === '') ? '—' : mobile;


  // إظهار نافذة النجاح (jQuery)
  $('#successModal').show();

  // منع إعادة تحميل الصفحة بعد الإرسال
  return false;
}
