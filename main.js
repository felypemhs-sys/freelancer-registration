document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registrationForm');
    const steps = document.querySelectorAll('.form-step');
    const nextBtns = document.querySelectorAll('.next-step');
    const prevBtns = document.querySelectorAll('.prev-step');
    const dots = document.querySelectorAll('.step-dot');
    const progressBar = document.getElementById('progressBar');
    const successScreen = document.getElementById('successScreen');
    
    let currentStep = 1;

    // --- NAVEGAÇÃO ENTRE ETAPAS ---

    function updateSteps() {
        // Atualiza visibilidade das seções
        steps.forEach((step, index) => {
            step.classList.toggle('active', index + 1 === currentStep);
        });

        // Atualiza os indicadores (dots)
        dots.forEach((dot, index) => {
            const stepNum = index + 1;
            dot.classList.toggle('active', stepNum === currentStep);
            dot.classList.toggle('completed', stepNum < currentStep);
        });

        // Atualiza a barra de progresso
        const progress = ((currentStep - 1) / (steps.length - 1)) * 100;
        progressBar.style.width = `${progress}%`;
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    nextBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (validateStep(currentStep)) {
                currentStep++;
                updateSteps();
            }
        });
    });

    prevBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentStep--;
            updateSteps();
        });
    });

    // --- MÁSCARAS DE INPUT ---

    const maskPatterns = {
        cpf: value => value.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4').substring(0, 14),
        rg: value => value.replace(/\D/g, '').replace(/(\d{2})(\d{3})(\d{3})(\d{1})/, '$1.$2.$3-$4').substring(0, 12),
        nascimento: value => value.replace(/\D/g, '').replace(/(\d{2})(\d{2})(\d{4})/, '$1/$2/$3').substring(0, 10),
        telefone: value => {
            value = value.replace(/\D/g, '');
            if (value.length <= 10) {
                return value.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3').substring(0, 14);
            } else {
                return value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3').substring(0, 15);
            }
        }
    };

    const applyMask = (id, pattern) => {
        const input = document.getElementById(id);
        if (!input) return;
        input.addEventListener('input', (e) => {
            const cursorPosition = e.target.selectionStart;
            const oldValue = e.target.value;
            e.target.value = maskPatterns[pattern](e.target.value);
            
            // Ajuste simples de cursor
            if (oldValue.length < e.target.value.length) {
                // Se adicionou caractere de máscara, pula ele
            }
        });
    };

    applyMask('cpf', 'cpf');
    applyMask('rg', 'rg');
    applyMask('nascimento', 'nascimento');
    applyMask('telefone', 'telefone');

    // --- VALIDAÇÕES ---

    function validateCPF(cpf) {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf.length !== 11 || !!cpf.match(/(\d)\1{10}/)) return false;
        let add = 0;
        for (let i = 0; i < 9; i++) add += parseInt(cpf.charAt(i)) * (10 - i);
        let rev = 11 - (add % 11);
        if (rev === 10 || rev === 11) rev = 0;
        if (rev !== parseInt(cpf.charAt(9))) return false;
        add = 0;
        for (let i = 0; i < 10; i++) add += parseInt(cpf.charAt(i)) * (11 - i);
        rev = 11 - (add % 11);
        if (rev === 10 || rev === 11) rev = 0;
        if (rev !== parseInt(cpf.charAt(10))) return false;
        return true;
    }

    function validateStep(step) {
        let isValid = true;
        const currentStepEl = document.getElementById(`step${step}`);
        const inputs = currentStepEl.querySelectorAll('input[required]');

        inputs.forEach(input => {
            const group = input.closest('.input-group') || input.closest('.upload-card') || input.closest('.checkbox-group');
            let fieldValid = true;

            if (input.type === 'checkbox') {
                fieldValid = input.checked;
            } else if (input.type === 'file') {
                fieldValid = input.files.length > 0;
            } else if (input.id === 'cpf') {
                fieldValid = validateCPF(input.value);
            } else if (input.id === 'email') {
                fieldValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
            } else {
                fieldValid = input.value.trim().length > 2;
            }

            if (!fieldValid) {
                if (group) group.classList.add('error');
                isValid = false;
            } else {
                if (group) group.classList.remove('error');
            }
        });

        return isValid;
    }

    // --- UPLOAD DE ARQUIVOS E PREVIEW ---

    const uploadInputs = document.querySelectorAll('input[type="file"]');
    
    uploadInputs.forEach(input => {
        const card = input.closest('.upload-card');
        
        // Drag and Drop
        card.addEventListener('dragover', (e) => {
            e.preventDefault();
            card.classList.add('drag-over');
        });

        card.addEventListener('dragleave', () => {
            card.classList.remove('drag-over');
        });

        card.addEventListener('drop', (e) => {
            e.preventDefault();
            card.classList.remove('drag-over');
            if (e.dataTransfer.files.length) {
                input.files = e.dataTransfer.files;
                handlePreview(input);
            }
        });

        input.addEventListener('change', () => {
            handlePreview(input);
        });
    });

    function handlePreview(input) {
        const file = input.files[0];
        if (!file) return;

        // Validação de tamanho (limite 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('O arquivo é muito grande. O limite é 5MB.');
            input.value = '';
            return;
        }

        const card = input.closest('.upload-card');
        const previewContainer = card.querySelector('.preview-container');
        const previewImg = previewContainer.querySelector('img');
        
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            previewContainer.classList.remove('hidden');
            card.classList.remove('error');
        };
        reader.readAsDataURL(file);

        // Botão remover
        const removeBtn = previewContainer.querySelector('.remove-upload');
        removeBtn.onclick = (e) => {
            e.stopPropagation();
            input.value = '';
            previewContainer.classList.add('hidden');
            previewImg.src = '';
        };
    }

    // --- ENVIO DO FORMULÁRIO ---

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        if (!validateStep(3)) return;

        const btnSubmit = document.getElementById('btnSubmit');
        const btnText = btnSubmit.querySelector('.btn-text');
        const loader = btnSubmit.querySelector('.loader');

        // Estado de Loading
        btnSubmit.disabled = true;
        btnText.style.opacity = '0.5';
        loader.classList.remove('hidden');

        // Simulação de envio para API (Google Sheets/Drive)
        try {
            // Aqui entraria a lógica de fetch para o backend ou Apps Script
            const formData = new FormData(form);
            console.log('Dados prontos para envio:', Object.fromEntries(formData));
            
            // Simulando delay de rede
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Sucesso
            form.classList.add('hidden');
            successScreen.classList.remove('hidden');
            progressBar.style.width = '100%';
            dots.forEach(dot => dot.classList.add('completed'));

        } catch (error) {
            console.error('Erro ao enviar:', error);
            alert('Ocorreu um erro ao processar seu cadastro. Tente novamente.');
        } finally {
            btnSubmit.disabled = false;
            btnText.style.opacity = '1';
            loader.classList.add('hidden');
        }
    });
});
