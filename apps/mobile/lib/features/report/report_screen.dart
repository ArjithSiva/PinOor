import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_image_compress/flutter_image_compress.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:geolocator/geolocator.dart';
import 'package:image_picker/image_picker.dart';
import 'package:latlong2/latlong.dart';
import 'package:path_provider/path_provider.dart';
import '../../core/config.dart';
import '../../core/locale.dart';
import '../../core/theme.dart';
import '../../data/app_state.dart';
import '../../data/models.dart';
import '../../data/wards.dart';

class ReportScreen extends StatefulWidget {
  final AppState state;
  final VoidCallback onSubmitted;

  const ReportScreen({
    super.key,
    required this.state,
    required this.onSubmitted,
  });

  @override
  State<ReportScreen> createState() => _ReportScreenState();
}

class _ReportScreenState extends State<ReportScreen> {
  final MapController _mapCtrl = MapController();
  final TextEditingController _titleCtrl = TextEditingController();
  final TextEditingController _descCtrl = TextEditingController();
  final ImagePicker _picker = ImagePicker();

  int _step = 0; // 0: Category, 1: Where, 2: Photo & Details, 3: Review
  CategoryKey _category = CategoryKey.pothole;
  LatLng _pin = ward190.center;
  double? _accuracy;
  bool _locationUnverified = true;
  bool _locating = false;
  bool _submitting = false;
  String? _photoPath;

  @override
  void dispose() {
    _titleCtrl.dispose();
    _descCtrl.dispose();
    super.dispose();
  }

  void _toast(String msg) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  Future<void> _useGps() async {
    setState(() => _locating = true);
    try {
      final enabled = await Geolocator.isLocationServiceEnabled();
      if (!enabled) {
        _toast(widget.state.t('Turn on GPS location services.', 'GPS சேவையை இயக்கவும்.'));
        return;
      }
      var perm = await Geolocator.checkPermission();
      if (perm == LocationPermission.denied) {
        perm = await Geolocator.requestPermission();
      }
      if (perm == LocationPermission.denied || perm == LocationPermission.deniedForever) {
        _toast(widget.state.t('Location permission denied.', 'இட அனுமதி மறுக்கப்பட்டது.'));
        return;
      }
      final pos = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(accuracy: LocationAccuracy.high),
      );
      final target = LatLng(pos.latitude, pos.longitude);
      setState(() {
        _pin = target;
        _accuracy = pos.accuracy;
        _locationUnverified = false;
      });
      _mapCtrl.move(target, 16);
    } catch (_) {
      _toast(widget.state.t('Could not read GPS location.', 'GPS இடத்தை அறிய முடியவில்லை.'));
    } finally {
      if (mounted) setState(() => _locating = false);
    }
  }

  Future<void> _pickPhoto(ImageSource source) async {
    try {
      final picked = await _picker.pickImage(source: source);
      if (picked == null) return;
      final dir = await getApplicationDocumentsDirectory();
      final outPath = '${dir.path}/pinoor_${DateTime.now().millisecondsSinceEpoch}.jpg';
      final compressed = await FlutterImageCompress.compressAndGetFile(
        picked.path,
        outPath,
        quality: 80,
        minWidth: AppConfig.maxImageDimension,
        minHeight: AppConfig.maxImageDimension,
        keepExif: false, // Strip GPS/EXIF strictly on-device before upload
      );
      if (compressed != null) {
        setState(() => _photoPath = compressed.path);
      } else {
        setState(() => _photoPath = picked.path);
      }
    } catch (_) {
      _toast(widget.state.t('Could not process photo.', 'புகைப்படத்தை சேர்க்க முடியவில்லை.'));
    }
  }

  Future<void> _submit() async {
    if (_submitting) return;
    final detected = detectWardFromCoords(_pin.latitude, _pin.longitude);
    if (detected == null) {
      setState(() => _step = 1);
      _toast(widget.state.t(
        'Please place the pin inside Ward 190 or Ward 191.',
        'வார்டு 190 அல்லது 191-க்குள் பின்னை வைக்கவும்.',
      ));
      return;
    }
    setState(() => _submitting = true);
    final finalTitle = _titleCtrl.text.trim().isNotEmpty
        ? _titleCtrl.text.trim()
        : '${_category.en} near ${detected.area}';
    await widget.state.submitReport(
      title: finalTitle,
      category: _category,
      description: _descCtrl.text.trim().isNotEmpty ? _descCtrl.text.trim() : finalTitle,
      lat: _pin.latitude,
      lng: _pin.longitude,
      accuracyMeters: _accuracy,
      locationUnverified: _locationUnverified,
      localPhotoPath: _photoPath,
    );
    if (!mounted) return;
    setState(() {
      _submitting = false;
      _step = 0;
      _titleCtrl.clear();
      _descCtrl.clear();
      _photoPath = null;
    });
    _toast(widget.state.t(
      'Report saved & queued to send.',
      'புகார் சேமிக்கப்பட்டு அனுப்ப வரிசையில் சேர்க்கப்பட்டது.',
    ));
    widget.onSubmitted();
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final locale = widget.state.locale;
    final detected = detectWardFromCoords(_pin.latitude, _pin.longitude);

    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        Text(
          tr(locale, 'Report a problem', 'புகார் அளிக்கவும்'),
          style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: p.text),
        ),
        const SizedBox(height: 10),
        Row(
          children: List.generate(4, (i) {
            final labels = [
              tr(locale, '1. What', '1. என்ன'),
              tr(locale, '2. Where', '2. எங்கே'),
              tr(locale, '3. Photo', '3. படம்'),
              tr(locale, '4. Send', '4. அனுப்பு'),
            ];
            final active = _step == i;
            return Expanded(
              child: Padding(
                padding: EdgeInsets.only(right: i < 3 ? 6 : 0),
                child: InkWell(
                  borderRadius: BorderRadius.circular(8),
                  onTap: () => setState(() => _step = i),
                  child: Container(
                    constraints: const BoxConstraints(minHeight: 44),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: active ? p.primary : p.surface,
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: active ? p.primary : p.borderStrong),
                    ),
                    child: Text(
                      labels[i],
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: active ? Colors.white : p.textMuted,
                      ),
                    ),
                  ),
                ),
              ),
            );
          }),
        ),
        const SizedBox(height: 14),
        if (_step == 0)
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  GridView.count(
                    crossAxisCount: 2,
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    mainAxisSpacing: 8,
                    crossAxisSpacing: 8,
                    childAspectRatio: 1.7,
                    children: CategoryKey.values.map((c) {
                      final selected = _category == c;
                      return InkWell(
                        borderRadius: BorderRadius.circular(10),
                        onTap: () => setState(() => _category = c),
                        child: Container(
                          padding: const EdgeInsets.all(10),
                          decoration: BoxDecoration(
                            color: selected ? p.primarySoft : p.surface,
                            borderRadius: BorderRadius.circular(10),
                            border: Border.all(
                              color: selected ? p.primary : p.border,
                              width: selected ? 2 : 1,
                            ),
                          ),
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(c.icon, size: 24, color: selected ? p.primary : p.text),
                              const SizedBox(height: 4),
                              Text(
                                c.label(locale),
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontWeight: FontWeight.w700,
                                  fontSize: 14,
                                  color: selected ? p.primary : p.text,
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 14),
                  ElevatedButton(
                    onPressed: () => setState(() => _step = 1),
                    child: Text(tr(locale, 'Next: Choose location', 'அடுத்து: இடம் தேர்வு')),
                  ),
                ],
              ),
            ),
          )
        else if (_step == 1)
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      ElevatedButton.icon(
                        onPressed: _locating ? null : _useGps,
                        icon: const Icon(Icons.my_location),
                        label: Text(_locating
                            ? tr(locale, 'Locating...', 'தேடுகிறது...')
                            : tr(locale, 'Use My GPS', 'என் GPS')),
                      ),
                      OutlinedButton(
                        onPressed: () {
                          setState(() {
                            _pin = ward190.center;
                            _locationUnverified = true;
                          });
                          _mapCtrl.move(ward190.center, 15);
                        },
                        child: Text(tr(locale, 'Ward 190', 'வார்டு 190')),
                      ),
                      OutlinedButton(
                        onPressed: () {
                          setState(() {
                            _pin = ward191.center;
                            _locationUnverified = true;
                          });
                          _mapCtrl.move(ward191.center, 15);
                        },
                        child: Text(tr(locale, 'Ward 191', 'வார்டு 191')),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(10),
                    child: SizedBox(
                      height: 280,
                      child: FlutterMap(
                        mapController: _mapCtrl,
                        options: MapOptions(
                          initialCenter: _pin,
                          initialZoom: 13.4,
                          onTap: (_, latLng) {
                            setState(() {
                              _pin = latLng;
                              _accuracy = null;
                              _locationUnverified = true;
                            });
                          },
                        ),
                        children: [
                          TileLayer(
                            urlTemplate: AppConfig.osmTileUrl,
                            userAgentPackageName: 'in.pinoor.app',
                          ),
                          PolygonLayer(
                            polygons: [
                              Polygon(
                                points: ward190.polygon,
                                color: p.primary.withValues(alpha: 0.08),
                                borderColor: p.primary,
                                borderStrokeWidth: 2,
                              ),
                              Polygon(
                                points: ward191.polygon,
                                color: p.amber.withValues(alpha: 0.14),
                                borderColor: p.progress,
                                borderStrokeWidth: 2,
                              ),
                            ],
                          ),
                          MarkerLayer(
                            markers: [
                              Marker(
                                point: _pin,
                                width: 40,
                                height: 40,
                                child: Icon(Icons.location_pin, color: p.primary, size: 40),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  if (detected != null)
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: p.primarySoft,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: p.primaryBorder),
                      ),
                      child: Text(
                        tr(
                          locale,
                          'Detected: ${detected.ward} — ${detected.area}',
                          'கண்டறியப்பட்டது: ${detected.ward} — ${detected.areaTa}',
                        ),
                        style: TextStyle(fontWeight: FontWeight.w700, color: p.primary),
                      ),
                    )
                  else
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: p.openSoft,
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(color: p.openBorder),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Text(
                            tr(
                              locale,
                              'Outside Ward 190 & 191. Tap below to jump back:',
                              'வார்டு 190 & 191 எல்லைக்கு வெளியே உள்ளது:',
                            ),
                            style: TextStyle(fontWeight: FontWeight.w700, color: p.openText),
                          ),
                          const SizedBox(height: 8),
                          Row(
                            children: [
                              Expanded(
                                child: OutlinedButton(
                                  onPressed: () {
                                    setState(() => _pin = ward190.center);
                                    _mapCtrl.move(ward190.center, 15);
                                  },
                                  child: Text(tr(locale, 'Ward 190', 'வார்டு 190')),
                                ),
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: OutlinedButton(
                                  onPressed: () {
                                    setState(() => _pin = ward191.center);
                                    _mapCtrl.move(ward191.center, 15);
                                  },
                                  child: Text(tr(locale, 'Ward 191', 'வார்டு 191')),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => setState(() => _step = 0),
                          child: Text(tr(locale, 'Back', 'பின்செல்க')),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: ElevatedButton(
                          onPressed: () => setState(() => _step = 2),
                          child: Text(tr(locale, 'Next: Photo', 'அடுத்து: படம்')),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          )
        else if (_step == 2)
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: () => _pickPhoto(ImageSource.camera),
                          icon: const Icon(Icons.camera_alt_outlined),
                          label: Text(tr(locale, 'Camera', 'கேமரா')),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: OutlinedButton.icon(
                          onPressed: () => _pickPhoto(ImageSource.gallery),
                          icon: const Icon(Icons.photo_library_outlined),
                          label: Text(tr(locale, 'Gallery', 'படங்கள்')),
                        ),
                      ),
                    ],
                  ),
                  if (_photoPath != null) ...[
                    const SizedBox(height: 10),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(8),
                      child: Image.file(
                        File(_photoPath!),
                        height: 180,
                        width: double.infinity,
                        fit: BoxFit.cover,
                      ),
                    ),
                  ],
                  const SizedBox(height: 10),
                  Text(
                    tr(
                      locale,
                      'GPS/EXIF metadata is stripped automatically on your phone before upload.',
                      'புகைப்படத்தின் GPS/EXIF விவரம் அனுப்பும் முன் தானாக நீக்கப்படும்.',
                    ),
                    style: TextStyle(fontSize: 13, color: p.textMuted),
                  ),
                  const SizedBox(height: 12),
                  TextField(
                    controller: _titleCtrl,
                    decoration: InputDecoration(
                      labelText: tr(locale, 'Short title', 'சுருக்கமான தலைப்பு'),
                    ),
                  ),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _descCtrl,
                    maxLines: 3,
                    decoration: InputDecoration(
                      labelText: tr(locale, 'Landmark or note (optional)', 'குறிப்பு / அடையாளம்'),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => setState(() => _step = 1),
                          child: Text(tr(locale, 'Back', 'பின்செல்க')),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: ElevatedButton(
                          onPressed: () => setState(() => _step = 3),
                          child: Text(tr(locale, 'Next: Review', 'அடுத்து: சரிபார்')),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          )
        else
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    '${tr(locale, 'Category', 'வகை')}: ${_category.label(locale)}',
                    style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    '${tr(locale, 'Ward', 'வார்டு')}: ${detected?.ward ?? tr(locale, 'Outside 190/191', 'வெளியே')}',
                    style: const TextStyle(fontSize: 16),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    '${tr(locale, 'Photo', 'புகைப்படம்')}: ${_photoPath != null ? tr(locale, '1 photo ready', '1 படம் தயார்') : tr(locale, 'None', 'இல்லை')}',
                    style: const TextStyle(fontSize: 16),
                  ),
                  const SizedBox(height: 14),
                  Row(
                    children: [
                      Expanded(
                        child: OutlinedButton(
                          onPressed: () => setState(() => _step = 2),
                          child: Text(tr(locale, 'Edit', 'திருத்து')),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: _submitting ? null : _submit,
                          icon: const Icon(Icons.send),
                          label: Text(_submitting
                              ? tr(locale, 'Saving...', 'சேமிக்கிறது...')
                              : tr(locale, 'Send report', 'அனுப்பு')),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }
}
