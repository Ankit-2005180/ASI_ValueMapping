// AS-i Valve IO Mapping Generator - JavaScript

// Data constants from application data
const channelMappings = {
    '11A': 0,
    '12A': 8,
    '11B': 16,
    '12B': 24,
    '21A': 0,
    '22A': 8,
    '21B': 16,
    '22B': 24,
	'31A': 0,
    '32A': 8,
    '31B': 16,
    '32B': 24,	
    '41A': 1,
    '42A': 9,
    '41B': 17,
    '42B': 25,
    '51A': 1,
    '52A': 9,
    '51B': 17,
    '52B': 25,
    '61A': 1,
    '62A': 9,
    '61B': 17,
    '62B': 25,
    '71A': 1,
    '72A': 9,
    '71B': 17,
    '72B': 25,	
	'81A': 2,
    '82A': 10,
    '81B': 18,
    '82B': 26,
    '91A': 2,
    '92A': 10,
    '91B': 18,
    '92B': 26,
    '101A': 2,
    '102A': 10,
    '101B': 18,
    '102B': 26,
    '111A': 2,
    '112A': 10,
    '111B': 18,
    '112B': 26,
	'121A': 3,
    '122A': 11,
    '121B': 19,
    '122B': 27,
    '131A': 3,
    '132A': 11,
    '131B': 19,
    '132B': 27,
    '141A': 3,
    '142A': 11,
    '141B': 19,
    '142B': 27,
    '151A': 3,
    '152A': 11,
    '151B': 19,
    '152B': 27,
	'161A': 4,
    '162A': 12,
    '161B': 20,
    '162B': 28,
    '171A': 4,
    '172A': 12,
    '171B': 20,
    '172B': 28,
    '181A': 4,
    '182A': 12,
    '181B': 20,
    '182B': 28,
    '191A': 4,
    '192A': 12,
    '191B': 20,
    '192B': 28,
	'201A': 5,
    '202A': 13,
    '201B': 21,
    '202B': 29,
    '211A': 5,
    '212A': 13,
    '211B': 21,
    '212B': 29,
    '221A': 5,
    '222A': 13,
    '221B': 21,
    '222B': 29,
    '231A': 5,
    '232A': 13,
    '231B': 21,
    '232B': 29,	
	'241A': 6,
    '242A': 14,
    '241B': 22,
    '242B': 30,
    '251A': 6,
    '252A': 14,
    '251B': 22,
    '252B': 30,
    '261A': 6,
    '262A': 14,
    '261B': 22,
    '262B': 30,
    '271A': 6,
    '272A': 14,
    '271B': 22,
    '272B': 30,	
	'281A': 7,
    '282A': 15,
    '281B': 23,
    '282B': 31,
    '291A': 7,
    '292A': 15,
    '291B': 23,
    '292B': 31,
    '301A': 7,
    '302A': 15,
    '301B': 23,
    '302B': 31,
    '311A': 7,
    '312A': 15,
    '311B': 23,
    '312B': 31
};

const valveTypes = {
    'SRC': {
        inputs: 2,
        outputs: 1,
        description: 'Single seat valve - 1 output, 2 inputs'
    },
    'MIXPROOF': {
        inputs: 2,
        outputs: 3,
        description: 'Mixproof valve - 3 outputs, 2 inputs'
    }
};

const tagDefinitions = {
    'NDZL': 'Feedback Close',
    'NDZH': 'Feedback Open',
    'XDYH': 'Output/Solenoid 1',
    'XDYS': 'Output Seat 1/Solenoid 2',
    'XDYI': 'Output Seat 2/Solenoid 3'
};

const nodeBitMapping = {
    1: 8, 
	2: 4, 
	3: 0, 
	4: 12,
    5: 8, 
	6: 4, 
	7: 0, 
	8: 12,
	9: 8,
	10: 4,
	11: 0,
	12: 12,
	13: 8,
	14: 4,
	15: 0,
	16: 12,
	17: 8,
	18: 4,
	19: 0,
	20: 12,
	21: 8,
	22: 4,
	23: 0,
	24: 12,
	25: 8,
	26: 4,
	27: 0,
	28: 12,
	29: 8,
	30: 4,
	31: 0
};

// Global variables
let valveList = [];
let currentMapping = [];

// Core AS-i mapping functions
function calculateIOAddress(channel, node, bitOffset, isInput) {
    const channelOffset = channelMappings[node + channel] || 0;
	console.log('bitOffset ' + bitOffset)
    const baseBit = nodeBitMapping[node] || 0;
    const dataArrayIndex = channelOffset;
    const finalBit = baseBit + bitOffset;
	console.log('finalBit ' + finalBit)
    const ioType = isInput ? 'I' : 'O';
    
    return `${ioType}.Data[${dataArrayIndex}].${finalBit}`;
}

function generateValveMapping(valveData) {
    const { valveTag, channel, node, deviceName, areaCode, valveNumber, valveType } = valveData;
    const mapping = [];
    
    // Input mappings (same for all valve types)
    const inputConfigs = [
        ['NDZL', 0, 'Feedback Close'],
        ['NDZH', 1, 'Feedback Open']
    ];
    
    inputConfigs.forEach(([tagSuffix, bitOffset, description]) => {
        const tagName = `${areaCode}_${tagSuffix}${valveNumber}`;
        const ioAddress = `${deviceName}:${calculateIOAddress(channel, parseInt(node), bitOffset, true)}`;
        console.log('ioAddress ' + ioAddress)
        mapping.push({
            type: 'Input',
            tagName,
            ioAddress,
            description,
            bitPosition: bitOffset
        });
    });
    
    // Output mappings (depends on valve type)
    let outputConfigs;
    if (valveType === 'SRC') {
        outputConfigs = [['XDYH', 1, 'Output/Solenoid 1']];
    } else if (valveType === 'MIXPROOF') {
        outputConfigs = [
            ['XDYH', 1, 'Output/Solenoid 1'],
            ['XDYS', 2, 'Output Seat 1/Solenoid 2'],
            ['XDYI', 3, 'Output Seat 2/Solenoid 3']
        ];
    }
    
    outputConfigs.forEach(([tagSuffix, bitOffset, description]) => {
        const tagName = `${areaCode}_${tagSuffix}${valveNumber}`;
        const ioAddress = `${deviceName}:${calculateIOAddress(channel, parseInt(node), bitOffset, false)}`;
        
        mapping.push({
            type: 'Output',
            tagName,
            ioAddress,
            description,
            bitPosition: bitOffset
        });
    });
    
    return mapping;
}

// Form handling functions
function getFormData() {
    return {
        valveTag: document.getElementById('valveTag').value.trim(),
        channel: document.getElementById('channel').value,
        node: document.getElementById('nodeNumber').value,
        deviceName: document.getElementById('deviceName').value.trim(),
        areaCode: document.getElementById('areaCode').value.trim(),
        valveNumber: document.getElementById('valveNumber').value.trim(),
        valveType: document.getElementById('valveType').value
    };
}

function clearForm() {
    document.getElementById('valveForm').reset();
    // Clear any existing messages
    clearMessages();
}

function validateFormData(data) {
    const errors = [];
    
    if (!data.valveTag) errors.push('Valve Tag is required');
    if (!data.channel) errors.push('AS-i Channel is required');
    if (!data.node || data.node < 1 || data.node > 31) errors.push('AS-i Node Number must be between 1-31');
    if (!data.deviceName) errors.push('Device Name is required');
    if (!data.areaCode) errors.push('Area Code is required');
    if (!data.valveNumber) errors.push('Valve Number is required');
    if (!data.valveType) errors.push('Valve Type is required');
    
    return errors;
}

function clearMessages() {
    const existingMessages = document.querySelectorAll('.success-message, .error-message');
    existingMessages.forEach(msg => msg.remove());
}

function showMessage(message, type = 'success') {
    clearMessages();
    
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'error' ? 'error-message' : 'success-message';
    messageDiv.textContent = message;
    
    const container = document.querySelector('.container');
    const firstCard = container.querySelector('.card');
    container.insertBefore(messageDiv, firstCard);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.remove();
        }
    }, 5000);
}

// Table management functions
function updateValveListTable() {
    const valveListTable = document.getElementById('valveListTable').getElementsByTagName('tbody')[0];
    const valveListSection = document.getElementById('valveListSection');
    
    valveListTable.innerHTML = '';
    
    valveList.forEach((valve, index) => {
        const row = valveListTable.insertRow();
        row.innerHTML = `
            <td>${valve.valveTag}</td>
            <td>${valve.channel}</td>
            <td>${valve.node}</td>
            <td>${valve.valveType}</td>
            <td>${valve.areaCode}</td>
            <td><button class="btn-delete" onclick="removeValve(${index})">Delete</button></td>
        `;
    });
    
    if (valveList.length > 0) {
        valveListSection.style.display = 'block';
        valveListSection.classList.add('section-reveal');
    } else {
        valveListSection.style.display = 'none';
    }
}

function updateMappingTable(mapping) {
    const mappingTable = document.getElementById('mappingTable').getElementsByTagName('tbody')[0];
    const mappingSection = document.getElementById('mappingSection');
    const exportSection = document.getElementById('exportSection');
    
    mappingTable.innerHTML = '';
    
    mapping.forEach(item => {
        const row = mappingTable.insertRow();
        const typeClass = item.type.toLowerCase() === 'input' ? 'type-badge--input' : 'type-badge--output';
        
        row.innerHTML = `
            <td><span class="type-badge ${typeClass}">${item.type}</span></td>
            <td>${item.tagName}</td>
            <td>${item.ioAddress}</td>
            <td>${item.description}</td>
            <td>${item.bitPosition}</td>
        `;
    });
    
    mappingSection.style.display = 'block';
    exportSection.style.display = 'block';
    mappingSection.classList.add('section-reveal');
    exportSection.classList.add('section-reveal');
}

function removeValve(index) {
    valveList.splice(index, 1);
    updateValveListTable();
    
    if (valveList.length === 0) {
        document.getElementById('mappingSection').style.display = 'none';
        document.getElementById('exportSection').style.display = 'none';
        currentMapping = [];
    }
    
    showMessage('Valve removed successfully');
}

function clearAllValves() {
    valveList = [];
    currentMapping = [];
    updateValveListTable();
    document.getElementById('mappingSection').style.display = 'none';
    document.getElementById('exportSection').style.display = 'none';
    showMessage('All valves cleared successfully');
}

// Excel export functions
function exportToExcel(data, filename) {
    try {
        if (typeof XLSX === 'undefined') {
            showMessage('Excel export library not available', 'error');
            return;
        }
        
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "AS-i IO Mapping");
        
        // Set column widths
        const cols = [
            { wch: 15 }, // Type
            { wch: 30 }, // Tag Name
            { wch: 40 }, // IO Address
            { wch: 25 }, // Description
            { wch: 12 }  // Bit Position
        ];
        ws['!cols'] = cols;
        
        XLSX.writeFile(wb, filename);
        showMessage(`Excel file "${filename}" exported successfully!`);
    } catch (error) {
        console.error('Export error:', error);
        showMessage('Error exporting to Excel. Please try again.', 'error');
    }
}

function exportSingleMapping() {
    if (currentMapping.length === 0) {
        showMessage('No mapping data to export', 'error');
        return;
    }
    
    const exportData = currentMapping.map(item => ({
        'Type': item.type,
        'Tag Name': item.tagName,
        'IO Address': item.ioAddress,
        'Description': item.description,
        'Bit Position': item.bitPosition
    }));
    
    const timestamp = new Date().toISOString().slice(0,10);
    exportToExcel(exportData, `AS-i_IO_Mapping_${timestamp}.xlsx`);
}

function exportAllValves() {
    if (valveList.length === 0) {
        showMessage('No valves to export', 'error');
        return;
    }
    
    let allMappings = [];
    
    valveList.forEach(valve => {
        const mapping = generateValveMapping(valve);
        allMappings = allMappings.concat(mapping.map(item => ({
            'Valve Tag': valve.valveTag,
            'Channel': valve.channel,
            'Node': valve.node,
            'Type': item.type,
            'Tag Name': item.tagName,
            'IO Address': item.ioAddress,
            'Description': item.description,
            'Bit Position': item.bitPosition
        })));
    });
    
    const timestamp = new Date().toISOString().slice(0,10);
    exportToExcel(allMappings, `AS-i_All_Valves_Mapping_${timestamp}.xlsx`);
}

// Event handlers
function handleGenerateMapping(e) {
    e.preventDefault();
    
    console.log('Generate mapping clicked');
    
    const formData = getFormData();
    console.log('Form data:', formData);
    
    const errors = validateFormData(formData);
    
    if (errors.length > 0) {
        showMessage('Please fix the following errors: ' + errors.join(', '), 'error');
        return;
    }
    
    try {
        currentMapping = generateValveMapping(formData);
        console.log('Generated mapping:', currentMapping);
        updateMappingTable(currentMapping);
        showMessage('Mapping generated successfully!');
    } catch (error) {
        console.error('Mapping generation error:', error);
        showMessage('Error generating mapping. Please check your inputs.', 'error');
    }
}

function handleAddToList() {
    console.log('Add to list clicked');
    
    const formData = getFormData();
    const errors = validateFormData(formData);
    
    if (errors.length > 0) {
        showMessage('Please fix the following errors: ' + errors.join(', '), 'error');
        return;
    }
    
    // Check for duplicate valve tags
    if (valveList.some(valve => valve.valveTag === formData.valveTag)) {
        showMessage('Valve tag already exists in the list', 'error');
        return;
    }
    
    valveList.push(formData);
    updateValveListTable();
    clearForm();
    showMessage('Valve added to list successfully!');
}

function handleClearForm() {
    console.log('Clear form clicked');
    clearForm();
    showMessage('Form cleared');
}

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('AS-i Valve IO Mapping Generator initialized');
    
    // Check if XLSX is loaded
    if (typeof XLSX === 'undefined') {
        console.warn('XLSX library not loaded');
    }
    
    // Get DOM elements
    const valveForm = document.getElementById('valveForm');
    const addToListBtn = document.getElementById('addToListBtn');
    const clearFormBtn = document.getElementById('clearFormBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const exportSingleBtn = document.getElementById('exportSingleBtn');
    const exportAllBtn = document.getElementById('exportAllBtn');
    
    // Add event listeners
    if (valveForm) {
        valveForm.addEventListener('submit', handleGenerateMapping);
        console.log('Form submit listener added');
    }
    
    if (addToListBtn) {
        addToListBtn.addEventListener('click', handleAddToList);
        console.log('Add to list listener added');
    }
    
    if (clearFormBtn) {
        clearFormBtn.addEventListener('click', handleClearForm);
        console.log('Clear form listener added');
    }
    
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', clearAllValves);
        console.log('Clear all listener added');
    }
    
    if (exportSingleBtn) {
        exportSingleBtn.addEventListener('click', exportSingleMapping);
        console.log('Export single listener added');
    }
    
    if (exportAllBtn) {
        exportAllBtn.addEventListener('click', exportAllValves);
        console.log('Export all listener added');
    }
    
    console.log('All event listeners initialized');
});

// Global functions for onclick handlers
window.removeValve = removeValve;