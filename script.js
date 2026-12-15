// list of all customers
var customers = [];

var nameInput = document.getElementById("nameInput");
var amountInput = document.getElementById("amountInput");
var addBtn = document.getElementById("addBtn");
var list = document.getElementById("list");
var totalText = document.getElementById("totalText");

// get today's date as text
function getToday() {
  return new Date().toLocaleDateString("tr-TR");
}

// load saved data from the browser
function loadData() {
  var saved = localStorage.getItem("customers");
  if (saved) {
    customers = JSON.parse(saved);
  }

  // old customers may not have a history yet
  for (var i = 0; i < customers.length; i++) {
    if (!customers[i].history) {
      customers[i].history = [];
    }
  }
}

// save data in the browser
function saveData() {
  localStorage.setItem("customers", JSON.stringify(customers));
}

// show all customers on the page
function showList() {
  list.innerHTML = "";
  var total = 0;

  for (let i = 0; i < customers.length; i++) {
    var li = document.createElement("li");

    var text = document.createElement("div");
    text.textContent = customers[i].name + " : " + customers[i].amount;
    li.appendChild(text);

    // show every record of this customer with its date
    for (var j = 0; j < customers[i].history.length; j++) {
      var record = customers[i].history[j];
      var line = document.createElement("div");
      line.className = "historyLine";
      line.textContent = record.date + " - " + record.type + ": " + record.amount;
      li.appendChild(line);
    }

    var payBtn = document.createElement("button");
    payBtn.textContent = "Öde";
    payBtn.className = "payBtn";
    payBtn.onclick = function () {
      payDebt(i);
    };

    var deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Sil";
    deleteBtn.className = "deleteBtn";
    deleteBtn.onclick = function () {
      deleteCustomer(i);
    };

    li.appendChild(payBtn);
    li.appendChild(deleteBtn);
    list.appendChild(li);

    total = total + customers[i].amount;
  }

  totalText.textContent = "Toplam: " + total;
}

// add a new debt
function addDebt() {
  var name = nameInput.value.trim();
  var amount = Number(amountInput.value);

  if (name == "" || amount <= 0) {
    alert("Lütfen isim ve tutar gir");
    return;
  }

  // if the customer already exists, add to his debt
  var found = false;
  for (var i = 0; i < customers.length; i++) {
    if (customers[i].name == name) {
      customers[i].amount = customers[i].amount + amount;
      customers[i].history.push({ date: getToday(), type: "Borç", amount: amount });
      found = true;
    }
  }

  if (found == false) {
    customers.push({
      name: name,
      amount: amount,
      history: [{ date: getToday(), type: "Borç", amount: amount }]
    });
  }

  nameInput.value = "";
  amountInput.value = "";

  saveData();
  showList();
}

// customer pays some of his debt
function payDebt(index) {
  var paid = Number(prompt("Ne kadar ödedi?"));

  if (paid > 0) {
    customers[index].amount = customers[index].amount - paid;
    customers[index].history.push({ date: getToday(), type: "Ödeme", amount: paid });

    // if he paid everything, remove him from the list
    if (customers[index].amount <= 0) {
      alert("Borç tamamen ödendi");
      customers.splice(index, 1);
    } else {
      alert("Ödenen: " + paid + "\nKalan: " + customers[index].amount);
    }

    saveData();
    showList();
  }
}

// delete a customer
function deleteCustomer(index) {
  var sure = confirm("Bu müşteri silinsin mi?");
  if (sure) {
    customers.splice(index, 1);
    saveData();
    showList();
  }
}

// save all data to a file on the phone
function backupData() {
  var text = JSON.stringify(customers);
  var blob = new Blob([text], { type: "text/plain" });
  var link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "borc-yedek-" + getToday() + ".txt";
  link.click();
}

// load all data back from a backup file
function restoreData(event) {
  var file = event.target.files[0];
  if (!file) {
    return;
  }

  var reader = new FileReader();
  reader.onload = function () {
    try {
      var data = JSON.parse(reader.result);

      if (!Array.isArray(data)) {
        alert("Geçersiz dosya");
        return;
      }

      var sure = confirm("Mevcut veriler silinecek. Devam edilsin mi?");
      if (sure) {
        localStorage.setItem("customers", JSON.stringify(data));
        loadData();
        showList();
        alert("Veriler geri yüklendi");
      }
    } catch (error) {
      alert("Geçersiz dosya");
    }
  };
  reader.readAsText(file);

  // clear the input so the same file can be chosen again
  event.target.value = "";
}

var backupBtn = document.getElementById("backupBtn");
var restoreBtn = document.getElementById("restoreBtn");
var fileInput = document.getElementById("fileInput");

backupBtn.onclick = backupData;
restoreBtn.onclick = function () {
  fileInput.click();
};
fileInput.onchange = restoreData;

addBtn.onclick = addDebt;

loadData();
showList();