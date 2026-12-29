# GenZ OS external Buildroot rules
include $(sort $(wildcard $(BR2_EXTERNAL_GENZOS_PATH)/package/*/*.mk))
